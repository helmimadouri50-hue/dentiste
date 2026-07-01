'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Phone, Calendar, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import Navbar from '../../components/navbar';
import { formatDate } from '../../lib/utils';

export default function ConfirmationPage() {
  const [request, setRequest] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('last_appointment_request');
      if (stored) {
        setRequest(JSON.parse(stored));
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-secondary-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full flex flex-col justify-center">
        
        {/* Card */}
        <div className="bg-white border border-secondary-200/60 p-8 sm:p-10 rounded-3xl shadow-sm text-center space-y-6">
          
          {/* Animated Success Check */}
          <div className="flex justify-center">
            <div className="p-4 bg-emerald-50 rounded-full border border-emerald-100 text-emerald-500 shadow-inner">
              <CheckCircle2 className="w-12 h-12" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-secondary-900 tracking-tight">Demande enregistrée avec succès !</h1>
            <p className="text-secondary-700 text-sm">Votre demande de rendez-vous a bien été transmise à notre secrétariat médical.</p>
          </div>

          {/* Request recap */}
          {request && (
            <div className="p-5 rounded-2xl bg-secondary-50 border border-secondary-200/60 text-left space-y-3.5 text-sm text-secondary-900">
              <h3 className="font-bold text-secondary-900 border-b border-secondary-200/50 pb-2">Récapitulatif de votre demande :</h3>
              
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-primary-500" />
                  <span>Date souhaitée : <span className="font-semibold">{formatDate(request.preferred_date)}</span></span>
                </div>
                
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-primary-500" />
                  <span>Créneau : <span className="font-semibold">{request.preferred_time_slot === 'morning' ? 'Matinée (08:30 - 12:30)' : 'Après-midi (13:30 - 19:30)'}</span></span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-primary-500" />
                  <span>N° de rappel : <span className="font-semibold">{request.patient_phone}</span></span>
                </div>
              </div>

              {request.is_urgent && (
                <div className="flex items-start gap-2 p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>Demande signalée comme urgente</span>
                </div>
              )}
            </div>
          )}

          {/* Next steps info */}
          <p className="text-xs text-secondary-700 leading-relaxed border-t border-secondary-100 pt-6">
            Le secrétariat du Dr. Sarah Bensaid étudie actuellement nos disponibilités. Nous vous rappellerons dans les plus brefs délais pour convenir de l'heure exacte de votre visite.
          </p>

          {/* Button */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-secondary-700 bg-white hover:bg-secondary-50 border border-secondary-200 rounded-xl transition-all"
            >
              Retour à l'accueil
            </Link>
            <Link
              href="/demande"
              className="inline-flex items-center justify-center gap-1.5 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-xl shadow-md transition-all cursor-pointer hover:scale-[1.01]"
            >
              Prendre un autre RDV
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}
