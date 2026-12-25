import React from 'react';
import { cn } from '@/lib/utils';

export const PageHeader: React.FC<{
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}> = ({ eyebrow, title, description, actions, className }) => (
  <div className={cn('flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6', className)}>
    <div className="min-w-0">
      {eyebrow && (
        <div className="text-xs font-semibold text-burgundy dark:text-gold-400 mb-0.5">
          {eyebrow}
        </div>
      )}
      <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-foreground leading-tight">
        {title}
      </h1>
      {description && <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">{actions}</div>}
  </div>
);
