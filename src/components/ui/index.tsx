import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------- BUTTON ----------
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-navy text-white hover:bg-navy-700 dark:bg-gold dark:text-navy-950 dark:hover:bg-gold-400 shadow-subtle',
      secondary:
        'bg-burgundy text-white hover:bg-burgundy-700 shadow-subtle',
      gold:
        'bg-gold text-navy-950 hover:bg-gold-400 font-semibold shadow-subtle',
      success:
        'bg-emerald-700 text-white hover:bg-emerald-800 shadow-subtle',
      outline:
        'border border-border bg-surface text-foreground hover:bg-surface-muted',
      ghost:
        'text-foreground/80 hover:bg-surface-muted hover:text-foreground',
      danger:
        'bg-red-700 text-white hover:bg-red-800 shadow-subtle',
    };
    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
      md: 'h-9 px-3.5 text-sm gap-2 rounded-md',
      lg: 'h-11 px-5 text-sm gap-2 rounded-md',
      icon: 'h-9 w-9 p-0 rounded-md',
    };
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

// ---------- CARD ----------
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn(
      'rounded-lg border border-border bg-surface text-foreground shadow-card',
      className
    )}
    {...props}
  />
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('px-5 py-4 border-b border-border flex items-center justify-between gap-3', className)} {...props} />
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h3 className={cn('text-sm font-semibold tracking-tight text-foreground', className)} {...props} />
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('p-5', className)} {...props} />
);

// ---------- BADGE ----------
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'navy' | 'gold' | 'burgundy' | 'success' | 'warning' | 'danger' | 'info';
}

export const Badge: React.FC<BadgeProps> = ({ className, tone = 'neutral', ...props }) => {
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    neutral: 'bg-surface-muted text-foreground/80 border-border',
    navy: 'bg-navy-50 text-navy border-navy-100 dark:bg-navy-800/70 dark:text-navy-100 dark:border-navy-600/50',
    gold: 'bg-gold-50 text-gold-700 border-gold-200 dark:bg-gold-600/20 dark:text-gold-200 dark:border-gold-500/30',
    burgundy: 'bg-burgundy-50 text-burgundy border-burgundy-100 dark:bg-burgundy/25 dark:text-burgundy-100 dark:border-burgundy/40',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
    warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    danger: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
    info: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-[11.5px] font-medium rounded-full border whitespace-nowrap',
        tones[tone],
        className
      )}
      {...props}
    />
  );
};

// ---------- INPUT / SELECT / TEXTAREA ----------
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-9 w-full rounded-md border border-input bg-surface px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'flex h-9 w-full rounded-md border border-input bg-surface px-3 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Select.displayName = 'Select';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[84px] w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({ className, ...props }) => (
  <label className={cn('text-xs font-medium text-foreground/85 block mb-1.5', className)} {...props} />
);

// ---------- MODAL / DIALOG ----------
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl', footer }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/55 backdrop-blur-[2px] no-print-bg"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          'w-full rounded-lg border border-border bg-surface shadow-elevated flex flex-col max-h-[90vh] overflow-hidden print-surface',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4 no-print">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground font-display text-lg leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-border bg-surface-muted/40 flex items-center justify-end gap-2 no-print">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- TABS ----------
export const Tabs: React.FC<{
  tabs: { key: string; label: string; count?: number }[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}> = ({ tabs, active, onChange, className }) => (
  <div className={cn('inline-flex items-center gap-1 p-1 rounded-md bg-surface-muted border border-border overflow-x-auto max-w-full', className)}>
    {tabs.map((tab) => {
      const isActive = tab.key === active;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={cn(
            'px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap inline-flex items-center gap-1.5',
            isActive
              ? 'bg-surface text-foreground shadow-subtle border border-border/80'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={cn(
                'px-1.5 py-0.2 text-[10px] rounded-full tabular-nums',
                isActive ? 'bg-navy-50 text-navy dark:bg-gold/20 dark:text-gold-200' : 'bg-background text-muted-foreground'
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

// ---------- SWITCH ----------
export const Switch: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={cn(
      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      checked ? 'bg-navy dark:bg-gold' : 'bg-border'
    )}
  >
    <span
      className={cn(
        'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
        checked ? 'translate-x-4' : 'translate-x-0'
      )}
    />
  </button>
);

// ---------- EMPTY STATE ----------
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6">
    <div className="h-11 w-11 rounded-full bg-surface-muted border border-border flex items-center justify-center text-muted-foreground mb-3">
      {icon}
    </div>
    <h4 className="text-sm font-semibold text-foreground">{title}</h4>
    <p className="text-xs text-muted-foreground max-w-sm mt-1">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

// ---------- SKELETON ----------
export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-md bg-surface-muted', className)} />
);

// ---------- PROGRESS BAR ----------
export const ProgressBar: React.FC<{ value: number; className?: string; tone?: 'navy' | 'gold' | 'success' | 'danger' | 'burgundy' }> = ({
  value,
  className,
  tone = 'navy',
}) => {
  const pct = Math.max(0, Math.min(100, value));
  const barColors = {
    navy: 'bg-navy dark:bg-gold',
    gold: 'bg-gold',
    success: 'bg-emerald-600',
    danger: 'bg-red-600',
    burgundy: 'bg-burgundy',
  };
  return (
    <div className={cn('h-1.5 w-full rounded-full bg-surface-muted overflow-hidden', className)}>
      <div className={cn('h-full rounded-full transition-all duration-300', barColors[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
};
