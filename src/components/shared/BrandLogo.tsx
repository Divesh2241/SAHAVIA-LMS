import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const BrandLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  inverted?: boolean;
  className?: string;
}> = ({ size = 'md', showText = true, subtitle = 'Sector 7, Karnal', inverted = false, className }) => {
  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-10 w-10' : 'h-9 w-9';
  return (
    <div className={cn('flex items-center gap-2.5 min-w-0', className)}>
      <div
        className={cn(
          'shrink-0 rounded-full bg-white p-0.5 border overflow-hidden',
          inverted ? 'border-white/20' : 'border-border',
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
          <div className="flex items-center gap-0.5">
            <span
              className={cn(
                'font-display font-bold text-[14px] tracking-[-0.03em] truncate',
                inverted ? 'text-white' : 'text-ink dark:text-foreground'
              )}
            >
              B.S. Academy
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-copper shrink-0 -mt-1" strokeWidth={2.2} />
          </div>
          <div
            className={cn(
              'text-[10px] uppercase tracking-[0.12em] font-medium truncate mt-0.5',
              inverted ? 'text-white/55' : 'text-muted-foreground'
            )}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
