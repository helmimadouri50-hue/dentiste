'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Stethoscope, Mail, Lock, AlertCircle, Database } from 'lucide-react';
import { db, isMock } from '../../lib/supabase';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function checkAuth() {
      const user = await db.auth.getUser();
      if (user) {
        router.push('/dashboard');
      }
    }
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await db.auth.signIn(email, password);

    if (res.success) {
      router.push('/dashboard');
    } else {
      setError(res.error || 'Erreur d\'authentification');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-tr from-secondary-900 via-secondary-800 to-primary-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-primary-500/10 blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-accent-500/10 blur-3xl animate-pulse-slow"></div>

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-primary-500 to-accent-500 shadow-lg shadow-primary-500/25">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Dentistria</h1>
          <p className="text-secondary-200 text-sm text-center">Accéder à l'espace professionnel de gestion du cabinet</p>
        </div>

        {/* Card */}
        <div className="glass-dark border border-secondary-700/50 p-8 rounded-2xl shadow-xl space-y-6 text-white">
          <h2 className="text-xl font-bold border-b border-secondary-700/50 pb-4 text-center">Connexion Espace Praticien</h2>

          {error && (
            <div className="p-3.5 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isMock && (
            <div className="p-3.5 bg-amber-950/30 border border-amber-500/30 rounded-xl text-amber-200 text-xs flex flex-col gap-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <Database className="w-4 h-4 text-amber-400" />
                <span>Mode Démo Activé (Mock DB)</span>
              </div>
              <p>Utilisez les identifiants de démonstration ci-dessous :</p>
              <div className="mt-1 font-mono bg-secondary-900/50 p-2 rounded border border-secondary-700/30 select-all">
                <p>Email: <span className="text-primary-300">dentiste@cabinet.com</span></p>
                <p>Mote de passe: <span className="text-primary-300">n'importe lequel</span></p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-secondary-200 flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary-400" />
                Adresse email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dr.sarah@cabinet.com"
                className="w-full px-4 py-3 rounded-xl border border-secondary-700 bg-secondary-900/40 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-secondary-700 text-sm transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-secondary-200 flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary-400" />
                Mot de passe
              </label>
              <input
                type="password"
                required={!isMock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-secondary-700 bg-secondary-900/40 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-secondary-700 text-sm transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-secondary-900 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-primary-600/20"
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <Link href="/" className="text-sm text-secondary-300 hover:text-primary-400 transition-colors">
            ← Retourner à l'espace public patient
          </Link>
        </div>
      </div>
    </main>
  );
}
