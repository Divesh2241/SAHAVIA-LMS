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
        <div className="text-[12.5px] font-semibold text-gold-700 dark:text-gold-400 mb-1">
          {eyebrow}
        </div>
      )}
      <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-navy dark:text-foreground leading-snug">
        {title}
      </h1>
      {description && <p className="text-[14.5px] text-muted-foreground mt-1 max-w-2xl leading-relaxed">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">{actions}</div>}
  </div>
);
