import React from 'react';
import { cn } from '@/lib/utils';

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  hint?: string;
  trend?: string;
  trendTone?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  accent?: 'navy' | 'gold' | 'burgundy' | 'success' | 'danger';
  className?: string;
  onClick?: () => void;
}> = ({ label, value, hint, trend, trendTone = 'neutral', icon, accent = 'navy', className, onClick }) => {
  const accentStrip = {
    navy: 'bg-navy dark:bg-navy-200',
    gold: 'bg-gold',
    burgundy: 'bg-burgundy',
    success: 'bg-verdigris',
    danger: 'bg-oxide',
  };
  const trendClass =
    trendTone === 'up'
      ? 'text-verdigris dark:text-emerald-400'
      : trendTone === 'down'
        ? 'text-oxide dark:text-red-400'
        : 'text-muted-foreground';

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative rounded-lg border border-border bg-surface p-4 shadow-card card-tactile overflow-hidden',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className={cn('absolute top-0 left-0 right-0 h-[2px]', accentStrip[accent])} />
      <div className="flex items-start justify-between gap-2">
        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</div>
        {icon && <div className="text-muted-foreground/75 shrink-0">{icon}</div>}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-display text-[26px] leading-none font-semibold tracking-tight text-foreground tabular-nums">{value}</span>
        {trend && <span className={cn('font-mono text-[10px] font-semibold tabular-nums', trendClass)}>{trend}</span>}
      </div>
      {hint && <div className="mt-1.5 text-[11px] text-muted-foreground truncate">{hint}</div>}
    </div>
  );
};
