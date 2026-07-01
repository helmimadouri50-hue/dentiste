import { LucideIcon } from 'lucide-react';

interface CardStatProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'primary' | 'amber' | 'cyan' | 'rose' | 'emerald';
  subtitle?: string;
}

export default function CardStat({ 
  title, 
  value, 
  icon: Icon, 
  color = 'primary', 
  subtitle 
}: CardStatProps) {
  
  const colors = {
    primary: {
      bg: 'bg-primary-50 text-primary-600 border-primary-100',
      iconBg: 'bg-primary-500 text-white shadow-primary-500/20'
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600 border-amber-100',
      iconBg: 'bg-amber-500 text-white shadow-amber-500/20'
    },
    cyan: {
      bg: 'bg-cyan-50 text-cyan-600 border-cyan-100',
      iconBg: 'bg-cyan-500 text-white shadow-cyan-500/20'
    },
    rose: {
      bg: 'bg-rose-50 text-rose-600 border-rose-100',
      iconBg: 'bg-rose-500 text-white shadow-rose-500/20'
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      iconBg: 'bg-emerald-500 text-white shadow-emerald-500/20'
    }
  };

  const scheme = colors[color];

  return (
    <div className={`p-6 rounded-2xl bg-white border border-secondary-200/60 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-300 group hover:-translate-y-0.5`}>
      <div className="space-y-2">
        <span className="text-sm font-medium text-secondary-700">{title}</span>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-secondary-900">{value}</span>
        </div>
        {subtitle && (
          <p className="text-xs text-secondary-700">{subtitle}</p>
        )}
      </div>
      <div className={`p-3.5 rounded-xl ${scheme.iconBg} shadow-md group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
