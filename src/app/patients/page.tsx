'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  UserPlus, 
  FileText, 
  Phone, 
  Mail, 
  Calendar,
  X,
  Plus,
  Loader2,
  Users,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { db } from '../../lib/supabase';
import { Patient } from '../../types';
import Sidebar from '../../components/sidebar';
import { calculateAge, formatDate } from '../../lib/utils';
import Link from 'next/link';

export default function PatientsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');
  
  // Creation modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'M' | 'F' | 'Other'>('M');
  const [address, setAddress] = useState('');
  const [historyTag, setHistoryTag] = useState('');
  const [historyList, setHistoryList] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadPatients = async () => {
    try {
      const user = await db.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const allPatients = await db.patients.list();
      setPatients(allPatients);
    } catch (err) {
      console.error('Error fetching patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, [router]);

  // Handle adding a medical history tag
  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (historyTag.trim() && !historyList.includes(historyTag.trim())) {
      setHistoryList([...historyList, historyTag.trim()]);
      setHistoryTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setHistoryList(historyList.filter(t => t !== tag));
  };

  // Submit Patient Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !dob) {
      setError('Veuillez remplir les champs obligatoires.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const newPatient = await db.patients.create({
        full_name: name,
        email: email || undefined,
        phone,
        date_of_birth: dob,
        gender,
        address: address || undefined,
        medical_history: historyList,
      });

      // Append to local state and reset form
      setPatients(prev => [newPatient, ...prev]);
      setShowCreateModal(false);
      resetForm();
    } catch (err: any) {
      console.error(err);
      setError('Impossible de créer la fiche patient.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setDob('');
    setGender('M');
    setAddress('');
    setHistoryTag('');
    setHistoryList([]);
    setError('');
  };

  // Search & Filter
  const filteredPatients = patients.filter(pat => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      pat.full_name.toLowerCase().includes(q) ||
      pat.phone.includes(q) ||
      (pat.email && pat.email.toLowerCase().includes(q));

    const matchesGender = genderFilter === 'ALL' || pat.gender === genderFilter;

    return matchesSearch && matchesGender;
  });

  return (
    <div className="min-h-screen bg-secondary-50 flex">
      <Sidebar />

      <main className="flex-1 sm:ml-64 p-6 sm:p-10 space-y-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Gestion des Patients</h1>
            <p className="text-secondary-700 text-sm mt-1">Consultez, modifiez et créez les fiches dossiers du cabinet.</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-xl shadow-md shadow-primary-500/10 hover:shadow-lg hover:shadow-primary-500/15 hover:scale-[1.01] transition-all cursor-pointer self-start"
          >
            <UserPlus className="w-4 h-4" />
            Créer une fiche patient
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Gender Filters */}
          <div className="flex gap-2">
            {['ALL', 'M', 'F'].map(g => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  genderFilter === g
                    ? 'bg-secondary-900 border-secondary-900 text-white'
                    : 'bg-white border-secondary-200 text-secondary-700 hover:bg-secondary-50'
                }`}
              >
                {g === 'ALL' ? 'Tous' : g === 'M' ? 'Hommes' : 'Femmes'}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative max-w-md w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-secondary-700" />
            </span>
            <input
              type="text"
              placeholder="Rechercher un patient par nom, tél..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-secondary-900 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-3">
            <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
            <p className="text-secondary-700 text-sm font-medium">Chargement du fichier patients...</p>
          </div>
        ) : (
          <>
            {filteredPatients.length === 0 ? (
              <div className="p-16 text-center rounded-2xl bg-white border border-secondary-200/60 shadow-sm space-y-2">
                <p className="text-secondary-700 font-semibold">Aucun patient enregistré</p>
                <p className="text-secondary-700 text-xs">Utilisez le bouton ci-dessus pour ajouter votre premier patient.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPatients.map(pat => (
                  <Link
                    key={pat.id}
                    href={`/patients/${pat.id}`}
                    className="p-6 rounded-2xl bg-white border border-secondary-200/60 shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Name & Avatar Row */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-50 to-primary-100 border border-primary-200/30 text-primary-600 font-semibold flex items-center justify-center">
                            {pat.full_name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h4 className="font-bold text-secondary-900 group-hover:text-primary-600 transition-colors leading-snug">
                              {pat.full_name}
                            </h4>
                            <span className="text-[10px] text-secondary-700">
                              Sexe : {pat.gender === 'M' ? 'Masculin' : pat.gender === 'F' ? 'Féminin' : 'Autre'}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-secondary-100 text-secondary-700 uppercase">
                          {calculateAge(pat.date_of_birth)} ans
                        </span>
                      </div>

                      {/* Contact Info */}
                      <div className="text-xs text-secondary-700 space-y-1.5 mt-5">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-secondary-700" />
                          <span>{pat.phone}</span>
                        </div>
                        {pat.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-secondary-700" />
                            <span className="truncate">{pat.email}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-secondary-700" />
                          <span>Né(e) le {formatDate(pat.date_of_birth)}</span>
                        </div>
                      </div>

                      {/* Medical History Tags */}
                      {pat.medical_history && pat.medical_history.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-4 border-t border-secondary-100 pt-4">
                          {pat.medical_history.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded text-[10px] font-medium bg-rose-50 border border-rose-100 text-rose-600"
                            >
                              {tag}
                            </span>
                          ))}
                          {pat.medical_history.length > 3 && (
                            <span className="text-[10px] text-secondary-700 self-center font-medium pl-1">
                              +{pat.medical_history.length - 3} de plus
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs font-semibold text-primary-600 mt-5 border-t border-secondary-100 pt-4 group-hover:text-primary-500">
                      <span>Consulter le dossier médical</span>
                      <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary-900/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl border border-secondary-200 shadow-2xl overflow-hidden animate-scale-up max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="text-lg font-bold">Créer une nouvelle fiche patient</h3>
                <p className="text-xs text-primary-100 opacity-90">Saisir les informations d'un dossier médical</p>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-6">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">
                  {error}
                </div>
              )}

              {/* Patient Basics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-900">Nom Complet *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Marc Lemoine"
                    className="w-full px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-900">N° Téléphone *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 11 22 33 44"
                    className="w-full px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-900">Adresse Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="marc.lemoine@email.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-900">Date de Naissance *</label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-900">Genre *</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  >
                    <option value="M">Masculin (M)</option>
                    <option value="F">Féminin (F)</option>
                    <option value="Other">Autre</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-900">Adresse Postale</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="12 rue Royale, Bordeaux"
                    className="w-full px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                  />
                </div>
              </div>

              {/* Medical History Tags */}
              <div className="space-y-2 border-t border-secondary-100 pt-4">
                <label className="text-xs font-semibold text-secondary-900 block">Antécédents Médicaux</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={historyTag}
                    onChange={(e) => setHistoryTag(e.target.value)}
                    placeholder="ex: Allergie Pénicilline, Hypertension..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-secondary-200 focus:ring-2 focus:ring-primary-500 focus:outline-none text-sm text-secondary-900 bg-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-4 py-2 bg-secondary-900 text-white rounded-xl text-sm font-semibold hover:bg-secondary-800 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </button>
                </div>

                {/* Display history tags */}
                {historyList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {historyList.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 border border-rose-100 text-rose-600"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:bg-rose-100 rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-secondary-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-secondary-700 bg-white hover:bg-secondary-50 border border-secondary-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all cursor-pointer shadow-md"
                >
                  {submitting ? 'Création...' : 'Créer la fiche'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
