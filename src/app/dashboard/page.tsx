'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  CalendarClock, 
  AlertTriangle, 
  CalendarRange, 
  Calendar, 
  Check, 
  X, 
  Star,
  Loader2,
  Clock
} from 'lucide-react';
import { db } from '../../lib/supabase';
import { Patient, Appointment } from '../../types';
import Sidebar from '../../components/sidebar';
import CardStat from '../../components/card-stat';
import ScheduleModal from '../../components/schedule-modal';
import { calculateAge, timeAgo } from '../../lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  // Load dashboard data
  const loadData = async () => {
    try {
      const user = await db.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      
      const [allPatients, allApts] = await Promise.all([
        db.patients.list(),
        db.appointments.list()
      ]);

      setPatients(allPatients);
      setAppointments(allApts);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [router]);

  // Actions
  const handleToggleUrgent = async (apt: Appointment) => {
    try {
      const updated = await db.appointments.update(apt.id, {
        is_urgent: !apt.is_urgent
      });
      // Update local state
      setAppointments(prev => prev.map(a => a.id === apt.id ? updated : a));
    } catch (err) {
      console.error('Error updating urgency:', err);
    }
  };

  const handleCancelApt = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette demande ?')) return;
    try {
      const updated = await db.appointments.update(id, {
        status: 'cancelled'
      });
      setAppointments(prev => prev.map(a => a.id === id ? updated : a));
    } catch (err) {
      console.error('Error cancelling appointment:', err);
    }
  };

  const handleScheduleSuccess = (updated: Appointment) => {
    // Refresh all data since scheduling might create a new patient dossier too
    loadData();
  };

  // Stats calculation
  const pendingRequests = appointments.filter(a => a.status === 'pending');
  const urgentCasesCount = pendingRequests.filter(a => a.is_urgent).length;
  const upcomingApts = appointments.filter(a => a.status === 'scheduled');
  
  return (
    <div className="min-h-screen bg-secondary-50 flex">
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 sm:ml-64 p-6 sm:p-10 space-y-8 overflow-y-auto">
        
        {/* Header section */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Tableau de bord</h1>
            <p className="text-secondary-700 text-sm mt-1">Cabinet Dentaire Dentistria — Suivi en temps réel</p>
          </div>
          <div className="text-xs text-secondary-700 font-medium bg-white px-4 py-2 border border-secondary-200/60 rounded-xl shadow-sm self-start">
            Fait aujourd'hui : {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-3">
            <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
            <p className="text-secondary-700 text-sm font-medium">Chargement des données du cabinet...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <CardStat 
                title="Patients Dossiers" 
                value={patients.length} 
                icon={Users} 
                color="primary"
                subtitle="Fiches de soins actives"
              />
              <CardStat 
                title="Demandes en attente" 
                value={pendingRequests.length} 
                icon={CalendarClock} 
                color="cyan"
                subtitle="Demandes de rdv en ligne"
              />
              <CardStat 
                title="Cas Urgents" 
                value={urgentCasesCount} 
                icon={AlertTriangle} 
                color="rose"
                subtitle="Demandes classées urgentes"
              />
              <CardStat 
                title="Rendez-vous à venir" 
                value={upcomingApts.length} 
                icon={CalendarRange} 
                color="emerald"
                subtitle="Planifiés dans le calendrier"
              />
            </div>

            {/* Dashboard main layout columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left col: Pending appointment requests */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-secondary-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary-500" />
                    Dernières demandes en attente
                  </h2>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-100 text-primary-600">
                    {pendingRequests.length} requêtes
                  </span>
                </div>

                {pendingRequests.length === 0 ? (
                  <div className="p-10 text-center rounded-2xl bg-white border border-secondary-200/60 shadow-sm space-y-2">
                    <p className="text-secondary-700 font-semibold">Aucune demande en attente</p>
                    <p className="text-secondary-700 text-xs">Toutes les demandes de rendez-vous ont été traitées.</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-secondary-200/60 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-secondary-50 border-b border-secondary-200 text-secondary-700 text-xs font-semibold uppercase tracking-wider">
                            <th className="px-6 py-4">Patient</th>
                            <th className="px-6 py-4">Souhait & Motif</th>
                            <th className="px-6 py-4 text-center">Urgence</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-secondary-100 text-sm text-secondary-900">
                          {pendingRequests.map((apt) => (
                            <tr key={apt.id} className="hover:bg-primary-50/10 transition-colors">
                              <td className="px-6 py-4">
                                <div className="font-semibold text-secondary-900">{apt.patient_name}</div>
                                <div className="text-xs text-secondary-700 flex flex-col mt-0.5">
                                  <span>🎂 {calculateAge(apt.patient_dob)} ans • 📞 {apt.patient_phone}</span>
                                  <span className="text-[10px] text-secondary-700 mt-0.5">{timeAgo(apt.created_at)}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-xs font-semibold text-primary-600 flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {apt.preferred_date} ({apt.preferred_time_slot === 'morning' ? 'Matin' : 'Aprem'})
                                </div>
                                <div className="text-xs text-secondary-700 mt-1 max-w-[200px] truncate" title={apt.reason}>
                                  {apt.reason}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button
                                  onClick={() => handleToggleUrgent(apt)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                                    apt.is_urgent
                                      ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                                      : 'bg-secondary-50 border-secondary-200 text-secondary-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
                                  }`}
                                >
                                  <Star className={`w-3.5 h-3.5 ${apt.is_urgent ? 'fill-rose-600' : ''}`} />
                                  <span>{apt.is_urgent ? 'Urgent' : 'Normal'}</span>
                                </button>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => handleCancelApt(apt.id)}
                                    className="p-1.5 text-secondary-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                                    title="Annuler la demande"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setSelectedApt(apt)}
                                    className="px-3 py-1.5 text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow shadow-primary-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                  >
                                    Planifier
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Right col: Upcoming appointments */}
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-secondary-900 flex items-center gap-2">
                  <CalendarRange className="w-5 h-5 text-emerald-500" />
                  Rendez-vous programmés
                </h2>

                {upcomingApts.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl bg-white border border-secondary-200/60 shadow-sm text-xs text-secondary-700 space-y-1">
                    <p className="font-semibold">Aucun rendez-vous à venir</p>
                    <p>Planifiez des demandes en attente pour commencer votre journée.</p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {upcomingApts
                      .sort((a, b) => new Date(a.scheduled_date || '').getTime() - new Date(b.scheduled_date || '').getTime())
                      .slice(0, 5)
                      .map((apt) => {
                        const date = new Date(apt.scheduled_date || '');
                        return (
                          <div 
                            key={apt.id}
                            className="p-4 rounded-xl bg-white border border-secondary-200/60 shadow-sm flex items-start gap-3 hover:shadow transition-shadow"
                          >
                            {/* Date Badge */}
                            <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 font-semibold w-12 text-center flex-shrink-0">
                              <span className="text-[10px] uppercase leading-none">
                                {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                              </span>
                              <span className="text-lg leading-none font-bold mt-1">
                                {date.getDate()}
                              </span>
                            </div>
                            {/* Details */}
                            <div className="overflow-hidden flex-1 space-y-1">
                              <div className="flex justify-between items-start gap-1">
                                <h4 className="text-sm font-bold text-secondary-900 truncate leading-none pt-0.5">
                                  {apt.patient_name}
                                </h4>
                                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')}
                                </span>
                              </div>
                              <p className="text-xs text-secondary-700 truncate">
                                Motif : {apt.reason}
                              </p>
                              <div className="flex items-center gap-2 pt-1">
                                {apt.is_urgent && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-600">
                                    Urgent
                                  </span>
                                )}
                                <span className="text-[10px] text-secondary-700">
                                  📞 {apt.patient_phone}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Appointment Scheduler Modal */}
      {selectedApt && (
        <ScheduleModal
          appointment={selectedApt}
          onClose={() => setSelectedApt(null)}
          onSuccess={handleScheduleSuccess}
        />
      )}
    </div>
  );
}
