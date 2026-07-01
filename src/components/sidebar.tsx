'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  CalendarCheck, 
  Users, 
  LogOut, 
  Stethoscope, 
  Database, 
  AlertCircle
} from 'lucide-react';
import { db, isMock } from '../lib/supabase';
import { Profile } from '../types';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);

  useEffect(() => {
    async function loadUser() {
      const currentUser = await db.auth.getUser();
      if (!currentUser) {
        router.push('/login');
      } else {
        setUser(currentUser);
      }
    }
    loadUser();
  }, [router]);

  const handleLogout = async () => {
    await db.auth.signOut();
    router.push('/login');
  };

  const navItems = [
    {
      name: 'Tableau de bord',
      href: '/dashboard',
      icon: LayoutDashboard
    },
    {
      name: 'Rendez-vous & Demandes',
      href: '/appointments',
      icon: CalendarCheck
    },
    {
      name: 'Gestion Patients',
      href: '/patients',
      icon: Users
    }
  ];

  return (
    <aside className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform -translate-x-full sm:translate-x-0">
      <div className="h-full px-4 py-6 overflow-y-auto bg-secondary-900 text-white flex flex-col justify-between">
        <div>
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 px-2 mb-8">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-primary-500 to-accent-500 shadow-md shadow-primary-500/25">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <span className="self-center text-xl font-bold tracking-tight bg-gradient-to-r from-white via-primary-200 to-accent-500 bg-clip-text text-transparent">
              Dentistria
            </span>
          </Link>

          {/* Profile Card */}
          {user && (
            <div className="p-4 rounded-2xl bg-secondary-800/50 border border-secondary-700/30 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-500 to-accent-500 flex items-center justify-center font-bold text-white shadow-inner">
                {user.full_name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate text-white">{user.full_name}</p>
                <p className="text-xs text-primary-200 uppercase tracking-widest font-medium">Dentiste</p>
              </div>
            </div>
          )}

          {/* Database Mode Badge */}
          <div className={`mx-2 mb-6 p-2.5 rounded-xl text-xs flex items-center gap-2 border ${
            isMock 
              ? 'bg-amber-950/20 border-amber-500/30 text-amber-300' 
              : 'bg-primary-950/20 border-primary-500/30 text-primary-300'
          }`}>
            <Database className="w-4 h-4 flex-shrink-0" />
            <div>
              <p className="font-semibold">{isMock ? 'Démonstration local' : 'Connecté à Supabase'}</p>
              <p className="text-[10px] opacity-75">{isMock ? 'Mock DB active' : 'PostgreSQL Live'}</p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md shadow-primary-600/10'
                      : 'text-secondary-200 hover:bg-secondary-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-secondary-200 group-hover:text-primary-100'
                  }`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-secondary-800/60">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-950/30 rounded-xl transition-all duration-200 group cursor-pointer"
          >
            <LogOut className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
            Se déconnecter
          </button>
        </div>
      </div>
    </aside>
  );
}
