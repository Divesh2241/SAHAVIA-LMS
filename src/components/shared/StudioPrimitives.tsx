import React, { useEffect, useState } from 'react';
import { cn, formatINR } from '@/lib/utils';

/** Minimal geometric monogram for Sahavia attribution */
export const SahaviaMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className={cn('h-3.5 w-3.5 shrink-0', className)}
    aria-hidden="true"
  >
    <rect x="1.5" y="1.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M13 6.5H8.5C7.4 6.5 6.5 7.2 6.5 8.1C6.5 9.1 7.4 9.7 8.5 9.9L11.5 10.3C12.6 10.5 13.5 11.1 13.5 12.1C13.5 13 12.6 13.7 11.5 13.7H7" stroke="#C58B16" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** Readable live IST clock readout */
export const LiveIstClock: React.FC<{ className?: string }> = ({ className }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);
  const dateLabel = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
  const timeLabel = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return (
    <span className={cn('text-xs font-medium text-muted-foreground whitespace-nowrap tabular-nums', className)}>
      {dateLabel} · {timeLabel}
    </span>
  );
};

/** Subtle live indicator dot */
export const PulseDot: React.FC<{ colorClass?: string; className?: string }> = ({
  colorClass = 'bg-emerald-600 text-emerald-600',
  className,
}) => (
  <span className={cn('relative inline-flex h-2 w-2 rounded-full pulse-ring shrink-0', colorClass, className)} />
);

/** Optical scanner corner brackets + animated sweep for QR attendance */
export const QrScannerFrame: React.FC<{ children: React.ReactNode; size?: number; expired?: boolean }> = ({
  children,
  size = 192,
  expired = false,
}) => (
  <div
    className="relative p-4 bg-white rounded-md border border-border shadow-card inline-flex items-center justify-center overflow-hidden"
    style={{ width: size + 32, height: size + 32 }}
  >
    <span className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-navy" />
    <span className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-navy" />
    <span className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-navy" />
    <span className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-navy" />
    {children}
    {!expired && (
      <div
        className="qr-laser pointer-events-none absolute left-3 right-3 top-4 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"
        aria-hidden="true"
      />
    )}
    {expired && (
      <div className="absolute inset-0 bg-white/90 flex items-center justify-center text-xs font-semibold text-oxide">
        Token Expired
      </div>
    )}
  </div>
);

/** Solid opaque crisp enterprise chart tooltip (zero bleed-through!) */
export const LedgerTooltip: React.FC<{
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
  label?: string;
  format?: 'inr' | 'pct' | 'count';
}> = ({ active, payload, label, format = 'count' }) => {
  if (!active || !payload?.length) return null;
  const fmt = (v: number) => {
    if (format === 'inr') return formatINR(v);
    if (format === 'pct') return `${v}%`;
    return String(v);
  };
  return (
    <div
      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 shadow-elevated text-xs bg-white dark:bg-[#181C26]"
      style={{ opacity: 1 }}
    >
      {label && (
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 pb-1 border-b border-slate-100 dark:border-slate-700">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <span
                className="h-2.5 w-2.5 rounded-[2px] shrink-0"
                style={{ backgroundColor: entry.color || '#1E2430' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
              {fmt(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Circular SVG attendance gauge */
export const AttendanceRing: React.FC<{ percent: number; size?: number; strokeWidth?: number }> = ({
  percent,
  size = 86,
  strokeWidth = 7,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const stroke = clamped >= 85 ? '#1B6B46' : clamped >= 75 ? '#C58B16' : '#B42318';
  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="hsl(var(--surface-muted))" strokeWidth={strokeWidth} />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="ring-progress"
        />
      </svg>
      <span className="absolute text-sm font-bold text-foreground tabular-nums font-display">{clamped}%</span>
    </div>
  );
};
