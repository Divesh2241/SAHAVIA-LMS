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
  const valueTone = {
    navy: 'text-foreground',
    gold: 'text-copper-700 dark:text-copper-300',
    burgundy: 'text-burgundy dark:text-copper-200',
    success: 'text-verdigris dark:text-emerald-400',
    danger: 'text-oxide dark:text-red-400',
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
        'rounded-[4px] border border-border bg-surface p-5 card-tactile',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">{label}</div>
        {icon && <div className="text-muted-foreground/70 shrink-0">{icon}</div>}
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <span className={cn('font-display text-[28px] leading-none font-medium tracking-[-0.03em] tabular-nums', valueTone[accent])}>
          {value}
        </span>
        {trend && <span className={cn('text-[11.5px] font-medium tabular-nums', trendClass)}>{trend}</span>}
      </div>
      {hint && <div className="mt-2 text-[12px] text-muted-foreground truncate">{hint}</div>}
    </div>
  );
};
