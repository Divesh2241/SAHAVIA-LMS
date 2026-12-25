import React from 'react';
import { cn } from '@/lib/utils';

export const BrandLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  inverted?: boolean;
  className?: string;
}> = ({ size = 'md', showText = true, subtitle = 'Sector 7, Karnal', inverted = false, className }) => {
  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  return (
    <div className={cn('flex items-center gap-2.5 min-w-0', className)}>
      <div
        className={cn(
          'shrink-0 rounded-full bg-white p-0.5 ring-1 shadow-subtle overflow-hidden',
          inverted ? 'ring-white/25' : 'ring-border',
          dims
        )}
      >
        <img
          src="/bs-academy-logo.png"
          alt="B.S. Academy official logo"
          className="h-full w-full object-cover rounded-full"
        />
      </div>
      {showText && (
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              'font-semibold text-[13px] tracking-tight truncate',
              inverted ? 'text-white' : 'text-navy dark:text-foreground'
            )}
          >
            B.S. Academy
          </div>
          <div
            className={cn(
              'text-[11px] truncate',
              inverted ? 'text-white/70' : 'text-muted-foreground'
            )}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
