import Navbar from '../components/navbar';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Clock, 
  Sparkles, 
  MapPin, 
  PhoneCall, 
  CalendarCheck,
  Award,
  Stethoscope,
  Heart
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-secondary-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32 bg-white">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-primary-500/10 to-accent-500/10 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-primary-500/5 to-cyan-500/5 rounded-full blur-3xl -z-10 -translate-x-1/3 translate-y-1/3"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Hero text */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-xs font-semibold text-primary-600">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Cabinet Dentaire de Haute Qualité à Paris</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-secondary-900 tracking-tight leading-[1.1]">
                Votre sourire mérite les soins les plus <span className="bg-gradient-to-r from-primary-500 to-accent-500 bg-clip-text text-transparent">précis et premium</span>
              </h1>
              <p className="text-secondary-700 text-base sm:text-lg max-w-xl leading-relaxed">
                Le Cabinet Dentistria vous accueille avec des technologies de pointe pour vos traitements bucco-dentaires. Prenez rendez-vous en ligne en moins de 2 minutes.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/demande"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-2xl shadow-lg shadow-primary-500/15 hover:shadow-xl hover:shadow-primary-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  <CalendarCheck className="w-5 h-5" />
                  Demander un rendez-vous
                </Link>
                <a
                  href="tel:+33123456789"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-medium text-secondary-700 bg-secondary-100/50 hover:bg-secondary-100 border border-secondary-200/40 hover:border-secondary-200 rounded-2xl transition-all"
                >
                  <PhoneCall className="w-5 h-5" />
                  Appeler le secrétariat
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-secondary-100 max-w-lg">
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-secondary-900">4.9★</div>
                  <div className="text-xs text-secondary-700">Note Google (500+ avis)</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-secondary-900">15+</div>
                  <div className="text-xs text-secondary-700">Ans d'expérience</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-secondary-900">02 min</div>
                  <div className="text-xs text-secondary-700">Réservation en ligne</div>
                </div>
              </div>
            </div>

            {/* Hero image card mock */}
            <div className="lg:col-span-5 relative">
              <div className="p-8 rounded-3xl bg-secondary-900 text-white shadow-2xl space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/20 rounded-full blur-2xl"></div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary-300">Soins & Spécialités</span>
                  <Award className="w-6 h-6 text-primary-400" />
                </div>
                
                <h3 className="text-2xl font-bold">Plateau technique moderne</h3>
                <p className="text-secondary-300 text-sm leading-relaxed">
                  Notre cabinet intègre les empreintes optiques 3D, les radiographies panoramiques numériques à faible rayonnement et les traitements laser pour des soins indolores et rapides.
                </p>

                <div className="space-y-3.5 pt-4 border-t border-secondary-800">
                  {[
                    'Soins conservateurs & Prévention',
                    'Orthodontie invisible (aligneurs)',
                    'Chirurgie & Implants dentaires',
                    'Esthétique & Blanchiment'
                  ].map((spec, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm text-secondary-100">
                      <ShieldCheck className="w-5 h-5 text-primary-400 flex-shrink-0" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 max-w-xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-secondary-900 tracking-tight">Nos traitements phares</h2>
            <p className="text-secondary-700 text-sm">Des soins personnalisés et de haute précision pour chaque tranche d'âge.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Esthétique du Sourire',
                desc: 'Blanchiment dentaire professionnel en cabine, facettes en céramique ultra-fines pour un alignement esthétique parfait.',
                icon: Sparkles,
                color: 'from-primary-500 to-accent-500'
              },
              {
                title: 'Implantologie & Prothèse',
                desc: 'Remplacement de dents manquantes par des implants en titane premium et couronnes céramiques conçues sur mesure.',
                icon: Stethoscope,
                color: 'from-cyan-500 to-primary-500'
              },
              {
                title: 'Prévention & Hygiène',
                desc: 'Détartrage et polissage par ultrasons, bilan carieux, traitement des gencives pour prévenir le déchaussement.',
                icon: Heart,
                color: 'from-primary-600 to-primary-800'
              }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-8 rounded-2xl bg-white border border-secondary-200/60 shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${item.color} text-white flex items-center justify-center shadow-md mb-6`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-secondary-900 mb-3">{item.title}</h3>
                  <p className="text-secondary-700 text-sm leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Meet the Dentist Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="p-2 rounded-3xl bg-secondary-100 border border-secondary-200/60 shadow-md aspect-square max-w-sm mx-auto flex items-center justify-center font-bold text-secondary-800 text-6xl bg-gradient-to-br from-primary-100 to-accent-50">
                Dr. SB
              </div>
            </div>
            <div className="lg:col-span-7 space-y-6">
              <span className="px-3 py-1.5 rounded-full bg-primary-50 text-xs font-semibold text-primary-600">Votre Praticienne</span>
              <h2 className="text-3xl font-extrabold text-secondary-900 tracking-tight">Dr. Sarah Bensaid</h2>
              <p className="text-secondary-700 font-medium">Chirurgien-dentiste diplômé de la Faculté de Chirurgie Dentaire de Paris.</p>
              <p className="text-secondary-700 text-sm leading-relaxed">
                "Je mets un point d'honneur à offrir des soins dentaires doux et personnalisés en utilisant les dernières innovations cliniques. Mon but est de vous réconcilier avec le fauteuil dentaire et de concevoir des sourires radieux et fonctionnels."
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-secondary-100 text-xs text-secondary-700 font-semibold uppercase tracking-wider">
                <div>• Thèse de Doctorat d'État</div>
                <div>• Certifiée Aligneurs Invisalign</div>
                <div>• D.U. Implantologie Orale</div>
                <div>• Membre Association Dentaire</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary-900 text-white py-12 border-t border-secondary-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Cabinet Dentistria</h3>
            <p className="text-secondary-300 text-sm max-w-xs">
              Votre espace de santé bucco-dentaire moderne, préventif et esthétique.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-widest text-primary-400">Horaires</h4>
            <ul className="text-secondary-300 text-sm space-y-2">
              <li>Lundi - Vendredi : 08:30 - 19:30</li>
              <li>Samedi : 09:00 - 13:00 (Urgences uniquement)</li>
              <li>Dimanche : Fermé</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-widest text-primary-400">Localisation</h4>
            <div className="text-secondary-300 text-sm space-y-2.5">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                <span>12 Ruelle du Faubourg Saint-Honoré, 75008 Paris</span>
              </p>
              <p className="flex items-start gap-2">
                <PhoneCall className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                <span>+33 1 23 45 67 89</span>
              </p>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-secondary-800 text-center text-xs text-secondary-300">
          © {new Date().getFullYear()} Dentistria. Tous droits réservés. Mentions légales et Politique de confidentialité.
        </div>
      </footer>
    </div>
  );
}
