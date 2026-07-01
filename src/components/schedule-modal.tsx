'use client';

import { useState } from 'react';
import { X, Calendar, Clock, AlertTriangle } from 'lucide-react';
import { Appointment } from '../types';
import { db } from '../lib/supabase';
import { calculateAge } from '../lib/utils';

interface ScheduleModalProps {
  appointment: Appointment;
  onClose: () => void;
  onSuccess: (updated: Appointment) => void;
}

export default function ScheduleModal({ appointment, onClose, onSuccess }: ScheduleModalProps) {
  const [date, setDate] = useState(appointment.preferred_date || '');
  const [time, setTime] = useState(appointment.preferred_time_slot === 'morning' ? '09:00' : '14:00');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      setError('Veuillez remplir la date et l\'heure');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      // Create a combined ISO string for scheduled_date
      const scheduledDateTime = new Date(`${date}T${time}:00`).toISOString();

      const updated = await db.appointments.update(appointment.id, {
        status: 'scheduled',
        scheduled_date: scheduledDateTime,
      });

      onSuccess(updated);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError('Impossible de planifier le rendez-vous. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary-900/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-lg bg-white rounded-2xl border border-secondary-200 shadow-2xl overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Planifier le rendez-vous</h3>
            <p className="text-xs text-primary-100 opacity-90">Demande de {appointment.patient_name}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {/* Patient Quick Info Card */}
          <div className="p-4 rounded-xl bg-secondary-50 border border-secondary-200/60 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-secondary-900">{appointment.patient_name}</span>
              <span className="text-secondary-700">{calculateAge(appointment.patient_dob)} ans ({appointment.patient_dob})</span>
            </div>
            <div className="text-xs text-secondary-700 space-y-1">
              <p>📞 Tel : {appointment.patient_phone}</p>
              <p>✉️ Email : {appointment.patient_email}</p>
              <p className="pt-2 border-t border-secondary-200 text-secondary-700 font-medium">
                Motif : <span className="text-secondary-900 italic font-normal">"{appointment.reason}"</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date Field */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-primary-500" />
                Date du rendez-vous
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-secondary-900 text-sm"
              />
              <p className="text-[11px] text-secondary-700">
                Souhait : {appointment.preferred_date}
              </p>
            </div>

            {/* Time Field */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-secondary-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary-500" />
                Heure précise
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-secondary-900 text-sm"
              />
              <p className="text-[11px] text-secondary-700">
                Créneau : {appointment.preferred_time_slot === 'morning' ? 'Matinée' : 'Après-midi'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-secondary-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-secondary-700 bg-white hover:bg-secondary-50 border border-secondary-200 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all duration-200"
            >
              {submitting ? 'Planification...' : 'Confirmer et planifier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
