'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Calendar, 
  Clock, 
  Check, 
  X, 
  AlertTriangle,
  Loader2,
  CalendarCheck,
  CalendarClock,
  CheckCircle,
  FileText
} from 'lucide-react';
import { db } from '../../lib/supabase';
import { Appointment } from '../../types';
import Sidebar from '../../components/sidebar';
import ScheduleModal from '../../components/schedule-modal';
import { formatDateTime, calculateAge } from '../../lib/utils';
import Link from 'next/link';

type TabType = 'pending' | 'scheduled' | 'completed' | 'cancelled';

export default function AppointmentsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  const loadAppointments = async () => {
    try {
      const user = await db.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const allApts = await db.appointments.list();
      setAppointments(allApts);
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [router]);

  // Actions
  const handleCancel = async (id: string) => {
    if (!confirm('Voulez-vous annuler ce rendez-vous ?')) return;
    try {
      const updated = await db.appointments.update(id, { status: 'cancelled' });
      setAppointments(prev => prev.map(a => a.id === id ? updated : a));
    } catch (err) {
      console.error('Error cancelling appointment:', err);
    }
  };

  const handleComplete = async (apt: Appointment) => {
    if (!confirm('Voulez-vous marquer ce rendez-vous comme effectué ?')) return;
    try {
      const updated = await db.appointments.update(apt.id, { status: 'completed' });
      setAppointments(prev => prev.map(a => a.id === apt.id ? updated : a));
      
      // Prompt user to record a clinical note for this patient
      if (apt.patient_id && confirm('Souhaitez-vous ajouter une note médicale de soins maintenant ?')) {
        router.push(`/patients/${apt.patient_id}`);
      }
    } catch (err) {
      console.error('Error completing appointment:', err);
    }
  };

  const handleScheduleSuccess = () => {
    loadAppointments();
  };

  // Filter & Search logic
  const filteredAppointments = appointments
    .filter(apt => apt.status === activeTab)
    .filter(apt => {
      const q = searchQuery.toLowerCase();
      return (
        apt.patient_name.toLowerCase().includes(q) ||
        apt.patient_phone.includes(q) ||
        apt.patient_email.toLowerCase().includes(q) ||
        apt.reason.toLowerCase().includes(q)
      );
    });

  const tabConfigs = [
    { type: 'pending' as TabType, label: 'En attente', icon: CalendarClock, color: 'text-amber-500' },
    { type: 'scheduled' as TabType, label: 'Planifiés', icon: Calendar, color: 'text-primary-500' },
    { type: 'completed' as TabType, label: 'Terminés', icon: CheckCircle, color: 'text-emerald-500' },
    { type: 'cancelled' as TabType, label: 'Annulés', icon: X, color: 'text-rose-500' }
  ];

  return (
    <div className="min-h-screen bg-secondary-50 flex">
      <Sidebar />

      <main className="flex-1 sm:ml-64 p-6 sm:p-10 space-y-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Rendez-vous</h1>
            <p className="text-secondary-700 text-sm mt-1">Gérer le calendrier, les demandes en ligne et les fiches horaires.</p>
          </div>
        </div>

        {/* Search & Tabs Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Tabs */}
          <div className="flex bg-white p-1 rounded-xl border border-secondary-200/60 shadow-sm self-start overflow-x-auto max-w-full">
            {tabConfigs.map(cfg => {
              const Icon = cfg.icon;
              const count = appointments.filter(a => a.status === cfg.type).length;
              return (
                <button
                  key={cfg.type}
                  onClick={() => setActiveTab(cfg.type)}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === cfg.type
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-sm'
                      : 'text-secondary-700 hover:text-secondary-900 hover:bg-secondary-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{cfg.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeTab === cfg.type ? 'bg-white/20 text-white' : 'bg-secondary-100 text-secondary-700'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative max-w-md w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-secondary-700" />
            </span>
            <input
              type="text"
              placeholder="Rechercher par patient, téléphone ou motif..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-secondary-900 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-3">
            <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
            <p className="text-secondary-700 text-sm font-medium">Chargement des rendez-vous...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.length === 0 ? (
              <div className="p-16 text-center rounded-2xl bg-white border border-secondary-200/60 shadow-sm space-y-2">
                <p className="text-secondary-700 font-semibold">Aucun rendez-vous trouvé</p>
                <p className="text-secondary-700 text-xs">Il n'y a pas d'éléments correspondants dans cette catégorie.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAppointments.map(apt => (
                  <div
                    key={apt.id}
                    className={`p-6 rounded-2xl bg-white border shadow-sm space-y-4 transition-all duration-200 hover:shadow-md flex flex-col justify-between ${
                      apt.is_urgent && apt.status === 'pending'
                        ? 'border-rose-200 ring-1 ring-rose-200/40 bg-rose-50/5'
                        : 'border-secondary-200/60'
                    }`}
                  >
                    {/* Top Row: Urgent Badge and Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {apt.is_urgent && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-600">
                            Urgence
                          </span>
                        )}
                        <span className="text-[10px] text-secondary-700">
                          {cfgDateLabel(apt)}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        apt.status === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                        apt.status === 'scheduled' ? 'bg-primary-50 text-primary-600 border border-primary-200' :
                        apt.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                        'bg-secondary-100 text-secondary-700'
                      }`}>
                        {apt.status === 'pending' ? 'À traiter' :
                         apt.status === 'scheduled' ? 'Planifié' :
                         apt.status === 'completed' ? 'Effectué' : 'Annulé'}
                      </span>
                    </div>

                    {/* Patient Info */}
                    <div>
                      <h4 className="font-bold text-secondary-900 text-base">{apt.patient_name}</h4>
                      <p className="text-xs text-secondary-700 mt-1">
                        🎂 {calculateAge(apt.patient_dob)} ans ({apt.patient_dob})
                      </p>
                      <div className="text-xs text-secondary-700 space-y-0.5 mt-2 bg-secondary-50/60 p-2.5 rounded-xl border border-secondary-200/40">
                        <p>📞 {apt.patient_phone}</p>
                        <p>✉️ {apt.patient_email}</p>
                      </div>
                    </div>

                    {/* Motif / Reason */}
                    <div className="text-xs text-secondary-900 border-t border-secondary-100 pt-3 flex-grow">
                      <span className="font-semibold text-secondary-700">Motif :</span>
                      <p className="mt-1 italic text-secondary-700">"{apt.reason}"</p>
                    </div>

                    {/* Schedule Time for Scheduled or Completed */}
                    {apt.scheduled_date && (
                      <div className="text-xs font-semibold text-primary-600 bg-primary-50 border border-primary-100 p-2.5 rounded-xl flex items-center gap-2 mt-2">
                        <Clock className="w-4 h-4 flex-shrink-0" />
                        <span>Planifié le {formatDateTime(apt.scheduled_date)}</span>
                      </div>
                    )}

                    {/* Action buttons footer */}
                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-secondary-100 mt-auto">
                      {apt.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleCancel(apt.id)}
                            className="px-3 py-2 text-xs font-medium text-secondary-700 hover:text-rose-600 bg-white hover:bg-rose-50 border border-secondary-200 rounded-lg transition-colors cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            onClick={() => setSelectedApt(apt)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow transition-all cursor-pointer"
                          >
                            Planifier
                          </button>
                        </>
                      )}

                      {apt.status === 'scheduled' && (
                        <>
                          <button
                            onClick={() => handleCancel(apt.id)}
                            className="px-3 py-2 text-xs font-medium text-secondary-700 hover:text-rose-600 bg-white hover:bg-rose-50 border border-secondary-200 rounded-lg transition-colors cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            onClick={() => handleComplete(apt)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg shadow transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Terminé
                          </button>
                        </>
                      )}

                      {apt.status === 'completed' && apt.patient_id && (
                        <Link
                          href={`/patients/${apt.patient_id}`}
                          className="px-3.5 py-2 text-xs font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Voir le dossier patient
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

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

function cfgDateLabel(apt: Appointment) {
  const now = new Date(apt.created_at);
  return `Demande du ${now.toLocaleDateString('fr-FR')}`;
}
