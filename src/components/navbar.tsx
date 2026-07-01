'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Stethoscope, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { db } from '../lib/supabase';

export default function Navbar() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function checkUser() {
      const user = await db.auth.getUser();
      setIsLoggedIn(!!user);
    }
    checkUser();
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-secondary-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-primary-500 to-accent-500 shadow-md shadow-primary-500/25 transition-transform duration-300 group-hover:rotate-12">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-secondary-900 group-hover:text-primary-500 transition-colors">
              Dentistria
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              href="/" 
              className={`text-sm font-medium transition-colors ${
                pathname === '/' 
                  ? 'text-primary-600' 
                  : 'text-secondary-700 hover:text-primary-500'
              }`}
            >
              Accueil
            </Link>
            <Link 
              href="/demande" 
              className={`text-sm font-medium transition-colors ${
                pathname === '/demande' 
                  ? 'text-primary-600' 
                  : 'text-secondary-700 hover:text-primary-500'
              }`}
            >
              Prendre RDV en ligne
            </Link>
          </nav>

          {/* Call to Action buttons */}
          <div className="flex items-center gap-4">
            <Link
              href="/demande"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-xl shadow-md shadow-primary-500/10 hover:shadow-lg hover:shadow-primary-500/15 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Prendre RDV
            </Link>
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-secondary-700 hover:text-primary-600 border border-secondary-200 hover:border-primary-500 bg-white hover:bg-primary-50/10 rounded-xl transition-all duration-200"
            >
              <User className="w-4 h-4 text-secondary-500" />
              <span>{isLoggedIn ? 'Mon Espace' : 'Espace Dentiste'}</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
