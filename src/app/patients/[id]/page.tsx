'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  Calendar, 
  MapPin, 
  ClipboardList, 
  FilePlus2, 
  Plus, 
  X, 
  Loader2,
  CheckCircle,
  FileText
} from 'lucide-react';
import { db } from '../../../lib/supabase';
import { Patient, Note, Profile } from '../../../types';
import Sidebar from '../../../components/sidebar';
import { calculateAge, formatDate, formatDateTime } from '../../../lib/utils';

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [dentist, setDentist] = useState<Profile | null>(null);

  // New Note Form State
  const [treatmentType, setTreatmentType] = useState('Consultation');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Medical History management state
  const [newHistTag, setNewHistTag] = useState('');
  const [updatingHist, setUpdatingHist] = useState(false);

  const treatmentOptions = [
    'Consultation', 
    'Carie', 
    'Détartrage', 
    'Extraction', 
    'Couronne', 
    'Canal', 
    'Orthodontie', 
    'Implant', 
    'Urgence'
  ];

  const loadPatientData = async () => {
    try {
      const user = await db.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setDentist(user);

      const [pat, patNotes] = await Promise.all([
        db.patients.get(id),
        db.notes.listByPatient(id)
      ]);

      if (!pat) {
        router.push('/patients');
        return;
      }

      setPatient(pat);
      setNotes(patNotes);
    } catch (err) {
      console.error('Error fetching patient profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatientData();
  }, [id, router]);

  // Submit new note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !dentist) return;

    try {
      setSubmitting(true);
      setError('');

      const newNote = await db.notes.create({
        patient_id: id,
        dentist_id: dentist.id,
        content: content.trim(),
        treatment_type: treatmentType,
      });

      // Insert at top of notes list
      setNotes(prev => [newNote, ...prev]);
      setContent('');
      setTreatmentType('Consultation');
    } catch (err: any) {
      console.error(err);
      setError('Impossible d\'ajouter la note de soin.');
    } finally {
      setSubmitting(false);
    }
  };

  // Add History Tag directly
  const handleAddHistoryTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !newHistTag.trim()) return;

    const currentHist = patient.medical_history || [];
    if (currentHist.includes(newHistTag.trim())) return;

    try {
      setUpdatingHist(true);
      const updatedHistory = [...currentHist, newHistTag.trim()];
      const updatedPat = await db.patients.update(patient.id, {
        medical_history: updatedHistory
      });
      setPatient(updatedPat);
      setNewHistTag('');
    } catch (err) {
      console.error('Error adding medical tag:', err);
    } finally {
      setUpdatingHist(false);
    }
  };

  // Remove History Tag directly
  const handleRemoveHistoryTag = async (tag: string) => {
    if (!patient) return;
    const currentHist = patient.medical_history || [];
    
    try {
      setUpdatingHist(true);
      const updatedHistory = currentHist.filter(t => t !== tag);
      const updatedPat = await db.patients.update(patient.id, {
        medical_history: updatedHistory
      });
      setPatient(updatedPat);
    } catch (err) {
      console.error('Error removing medical tag:', err);
    } finally {
      setUpdatingHist(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 flex">
      <Sidebar />

      <main className="flex-1 sm:ml-64 p-6 sm:p-10 space-y-8 overflow-y-auto">
        {/* Back Link */}
        <div>
          <button
            onClick={() => router.push('/patients')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-secondary-700 hover:text-primary-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à la liste des patients
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-3">
            <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
            <p className="text-secondary-700 text-sm font-medium">Chargement du dossier médical...</p>
          </div>
        ) : !patient ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-secondary-200 shadow-sm">
            <p className="text-secondary-700">Dossier introuvable</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left Column: Patient Profile Details */}
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-white border border-secondary-200/60 shadow-sm space-y-6">
                {/* Big Initials */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-500 to-accent-500 text-white text-2xl font-bold flex items-center justify-center shadow-lg shadow-primary-500/20">
                    {patient.full_name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <h2 className="text-xl font-extrabold text-secondary-900 mt-4 leading-snug">
                    {patient.full_name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary-100 text-secondary-700 mt-2">
                    {patient.gender === 'M' ? 'Homme' : patient.gender === 'F' ? 'Femme' : 'Autre'} • {calculateAge(patient.date_of_birth)} ans
                  </span>
                </div>

                {/* Contact Card */}
                <div className="space-y-4 border-t border-secondary-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-700">
                    Coordonnées
                  </h3>
                  <div className="space-y-3 text-sm text-secondary-900">
                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-primary-500 mt-0.5" />
                      <span>{patient.phone}</span>
                    </div>
                    {patient.email && (
                      <div className="flex items-start gap-3">
                        <Mail className="w-4 h-4 text-primary-500 mt-0.5" />
                        <span className="break-all">{patient.email}</span>
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <Calendar className="w-4 h-4 text-primary-500 mt-0.5" />
                      <span>Né(e) le {formatDate(patient.date_of_birth)}</span>
                    </div>
                    {patient.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-primary-500 mt-0.5" />
                        <span>{patient.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Medical History Section */}
                <div className="space-y-4 border-t border-secondary-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-700 flex items-center justify-between">
                    <span>Antécédents Médicaux</span>
                  </h3>
                  
                  {/* List tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {patient.medical_history && patient.medical_history.length > 0 ? (
                      patient.medical_history.map(tag => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 border border-rose-100 text-rose-600"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveHistoryTag(tag)}
                            disabled={updatingHist}
                            className="hover:bg-rose-100 rounded-full p-0.5 disabled:opacity-50"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-secondary-700 italic">Aucun antécédent signalé.</p>
                    )}
                  </div>

                  {/* Inline Form to Add Tag */}
                  <form onSubmit={handleAddHistoryTag} className="flex gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="Ajouter (ex: Asthme)"
                      value={newHistTag}
                      onChange={(e) => setNewHistTag(e.target.value)}
                      disabled={updatingHist}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-secondary-200 text-xs focus:ring-1 focus:ring-primary-500 focus:outline-none bg-white text-secondary-900"
                    />
                    <button
                      type="submit"
                      disabled={updatingHist}
                      className="p-2 bg-secondary-900 text-white rounded-lg hover:bg-secondary-800 transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Right Column: Treatment notes Timeline */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Form: Add Treatment Note */}
              <div className="p-6 rounded-2xl bg-white border border-secondary-200/60 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-secondary-900 flex items-center gap-2">
                  <FilePlus2 className="w-5 h-5 text-primary-500" />
                  Nouvelle note de soin / Acte clinique
                </h3>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl">
                    {error}
                  </div>
                )}

                <form onSubmit={handleAddNote} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-secondary-900">Type de traitement</label>
                      <select
                        value={treatmentType}
                        onChange={(e) => setTreatmentType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-secondary-200 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none bg-white text-secondary-900"
                      >
                        {treatmentOptions.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-secondary-900">Détails des soins & observations</label>
                    <textarea
                      required
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Notez les observations cliniques, l'anesthésie effectuée, les prescriptions, les prochaines étapes..."
                      rows={3}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                    />
                  </div>

                  <div className="flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={submitting || !content.trim()}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all cursor-pointer shadow shadow-primary-600/10"
                    >
                      {submitting ? 'Enregistrement note...' : 'Enregistrer l\'acte'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Timeline of Previous Notes */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-secondary-900 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-secondary-900" />
                  Historique médical ({notes.length} actes enregistrés)
                </h3>

                {notes.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-white border border-secondary-200/60 shadow-sm text-xs text-secondary-700 space-y-1">
                    <p className="font-semibold text-secondary-900">Historique vide</p>
                    <p>Aucun acte clinique n'a encore été enregistré pour ce patient.</p>
                  </div>
                ) : (
                  <div className="relative border-l border-secondary-200 ml-4 pl-6 space-y-6">
                    {notes.map(note => (
                      <div key={note.id} className="relative group">
                        {/* Timeline Bullet */}
                        <span className="absolute -left-[31px] top-1.5 flex items-center justify-center w-5 h-5 rounded-full bg-primary-100 border-2 border-primary-500">
                          <CheckCircle className="w-3 h-3 text-primary-600" />
                        </span>

                        {/* Note Card */}
                        <div className="p-5 rounded-xl bg-white border border-secondary-200/60 shadow-sm hover:shadow transition-shadow space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-primary-50 border border-primary-100 text-primary-600 uppercase">
                              {note.treatment_type}
                            </span>
                            <span className="text-[10px] text-secondary-700 font-medium">
                              📅 {formatDateTime(note.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-secondary-900 whitespace-pre-line leading-relaxed">
                            {note.content}
                          </p>
                          <div className="text-[10px] text-secondary-700 font-medium border-t border-secondary-100 pt-2 flex items-center gap-1">
                            <span>Soin consigné par :</span>
                            <span className="text-secondary-900 font-semibold">{note.dentist_name || 'Dr. Sarah Bensaid'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
