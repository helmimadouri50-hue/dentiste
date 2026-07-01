'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Calendar, 
  User, 
  Mail, 
  Phone, 
  CalendarClock, 
  AlertTriangle,
  Stethoscope,
  HeartHandshake
} from 'lucide-react';
import { db } from '../../lib/supabase';
import Navbar from '../../components/navbar';

export default function DemandePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<'morning' | 'afternoon'>('morning');
  const [reason, setReason] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !dob || !preferredDate || !reason) {
      setError('Veuillez remplir tous les champs obligatoires (*)');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const aptRequest = {
        patient_name: name,
        patient_email: email,
        patient_phone: phone,
        patient_dob: dob,
        preferred_date: preferredDate,
        preferred_time_slot: timeSlot,
        is_urgent: isUrgent,
        reason: reason,
      };

      // Store in session storage to display recap on /confirmation
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('last_appointment_request', JSON.stringify(aptRequest));
      }

      await db.appointments.createRequest(aptRequest);

      router.push('/confirmation');
    } catch (err: any) {
      console.error(err);
      setError('Une erreur est survenue lors de l\'envoi de votre demande. Réessayez.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-6">
        
        {/* Banner Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex p-2.5 bg-primary-50 rounded-2xl border border-primary-100 text-primary-600">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Demande de rendez-vous en ligne</h1>
          <p className="text-secondary-700 text-sm max-w-md mx-auto">Remplissez ce formulaire et notre cabinet reviendra vers vous par téléphone pour confirmer le créneau précis.</p>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-secondary-200/60 p-6 sm:p-10 rounded-3xl shadow-sm space-y-6">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-600 text-sm rounded-2xl flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Section: Patient Identity */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary-600 pb-2 border-b border-secondary-100">
                1. Vos Informations Personnelles
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full name */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-secondary-700" />
                    Nom complet *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jean Dupont"
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                {/* DOB */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-secondary-700" />
                    Date de naissance *
                  </label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-secondary-700" />
                    N° Téléphone Mobile *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 12 34 56 78"
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-secondary-700" />
                    Adresse email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jean.dupont@email.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Section: Appointment details */}
            <div className="space-y-4 pt-4 border-t border-secondary-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary-600 pb-2 border-b border-secondary-100">
                2. Détails du rendez-vous
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Preferred Date */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-secondary-700" />
                    Date souhaitée *
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]} // Block past dates
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                {/* Preferred time slot */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-secondary-700" />
                    Créneau de préférence *
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  >
                    <option value="morning">Matinée (08:30 - 12:30)</option>
                    <option value="afternoon">Après-midi (13:30 - 19:30)</option>
                  </select>
                </div>
              </div>

              {/* Consultation reason */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-secondary-700" />
                  Motif de consultation *
                </label>
                <textarea
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Expliquez brièvement votre besoin (ex: contrôle annuel, douleur molaire, saignement des gencives, devis couronne...)"
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                />
              </div>
            </div>

            {/* Section: Urgency details */}
            <div className="p-4.5 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="mt-1 w-4.5 h-4.5 text-primary-600 border-secondary-300 rounded focus:ring-primary-500 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-bold text-secondary-900">
                    Signaler cette demande comme une URGENCE DENTAIRE
                  </span>
                  <p className="text-xs text-secondary-700 mt-0.5">
                    Cochez cette case uniquement si vous souffrez de douleurs aiguës non calmées par les antalgiques, d'un gonflement ou d'un traumatisme suite à un choc.
                  </p>
                </div>
              </label>

              {isUrgent && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 space-y-1.5 flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Attention :</span>
                    <p>Pour toute urgence vitale, hémorragie abondante ou traumatisme facial grave, contactez immédiatement le SAMU en composant le 15.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-primary-600/10 flex items-center justify-center"
            >
              {loading ? 'Envoi de votre demande...' : 'Envoyer la demande de rendez-vous'}
            </button>
          </form>
        </div>

      </main>
    </div>
  );
}
