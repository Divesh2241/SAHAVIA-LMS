import React, { useEffect, useState } from 'react';
import { cn, formatINR } from '@/lib/utils';

/** Minimal architectural monogram for Sahavia attribution */
export const SahaviaMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className={cn('h-3.5 w-3.5 shrink-0', className)}
    aria-hidden="true"
  >
    <rect x="1.5" y="1.5" width="17" height="17" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M6.5 13.5L13.5 6.5M13.5 6.5H8.5M13.5 6.5V11.5" stroke="#C87143" strokeWidth="1.7" strokeLinecap="square" />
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
    <span className={cn('text-[11.5px] font-medium text-muted-foreground whitespace-nowrap tabular-nums tracking-[0.01em]', className)}>
      {dateLabel} · {timeLabel}
    </span>
  );
};

/** Subtle live indicator dot */
export const PulseDot: React.FC<{ colorClass?: string; className?: string }> = ({
  colorClass = 'bg-verdigris text-verdigris',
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
    className="relative p-4 bg-white rounded-[3px] border border-border inline-flex items-center justify-center overflow-hidden"
    style={{ width: size + 32, height: size + 32 }}
  >
    <span className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-ink" />
    <span className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-ink" />
    <span className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-ink" />
    <span className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-ink" />
    {children}
    {!expired && (
      <div
        className="qr-laser pointer-events-none absolute left-3 right-3 top-4 h-[2px] bg-gradient-to-r from-transparent via-copper to-transparent"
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

/** Solid opaque crisp enterprise chart tooltip (zero bleed-through) */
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
      className="rounded-[3px] border border-stonebg-400 dark:border-border px-3.5 py-2.5 shadow-elevated text-xs bg-white dark:bg-[#1F1F1D]"
      style={{ opacity: 1 }}
    >
      {label && (
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground mb-1.5 pb-1 border-b border-border">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-2 text-foreground/80 font-medium">
              <span
                className="h-2 w-2 shrink-0"
                style={{ backgroundColor: entry.color || '#181817' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-foreground tabular-nums">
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
  strokeWidth = 6,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const stroke = clamped >= 85 ? '#1F6A4A' : clamped >= 75 ? '#C87143' : '#A8322D';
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
          strokeLinecap="butt"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="ring-progress"
        />
      </svg>
      <span className="absolute text-sm font-semibold text-foreground tabular-nums font-display">{clamped}%</span>
    </div>
  );
};
