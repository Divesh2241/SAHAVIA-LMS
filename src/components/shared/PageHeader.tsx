import React from 'react';
import { cn } from '@/lib/utils';

export const PageHeader: React.FC<{
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}> = ({ eyebrow, title, description, actions, className }) => (
  <div className={cn('flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-border', className)}>
    <div className="min-w-0">
      {eyebrow && (
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-muted-foreground mb-2">
          <span className="eyebrow-dot" />
          <span>{eyebrow}</span>
        </div>
      )}
      <h1 className="font-display text-2xl sm:text-[30px] font-medium tracking-[-0.03em] text-foreground leading-[1.15]">
        {title}
      </h1>
      {description && <p className="text-[13.5px] text-muted-foreground mt-1.5 max-w-2xl leading-relaxed">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">{actions}</div>}
  </div>
);
