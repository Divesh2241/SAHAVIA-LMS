import React, { useEffect, useState } from 'react';
import { cn, formatINR } from '@/lib/utils';

/** Minimal geometric monogram for Sahavia engineering attribution */
export const SahaviaMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className={cn('h-3.5 w-3.5 shrink-0', className)}
    aria-hidden="true"
  >
    <rect x="1.5" y="1.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M13 6.5H8.5C7.4 6.5 6.5 7.2 6.5 8.1C6.5 9.1 7.4 9.7 8.5 9.9L11.5 10.3C12.6 10.5 13.5 11.1 13.5 12.1C13.5 13 12.6 13.7 11.5 13.7H7" stroke="#C98A12" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** Live ticking IST clock readout in monospace */
export const LiveIstClock: React.FC<{ className?: string }> = ({ className }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return (
    <span className={cn('font-mono text-[11px] tabular-nums text-muted-foreground whitespace-nowrap', className)}>
      {time} IST
    </span>
  );
};

/** Subtle live radar pulse dot */
export const PulseDot: React.FC<{ colorClass?: string; className?: string }> = ({
  colorClass = 'bg-emerald-600 text-emerald-600',
  className,
}) => (
  <span className={cn('relative inline-flex h-2 w-2 rounded-full pulse-ring shrink-0', colorClass, className)} />
);

/** Optical scanner corner brackets + animated laser sweep for QR session frame */
export const QrScannerFrame: React.FC<{ children: React.ReactNode; size?: number; expired?: boolean }> = ({
  children,
  size = 192,
  expired = false,
}) => (
  <div
    className="relative p-4 bg-white rounded-md border border-border shadow-card inline-flex items-center justify-center overflow-hidden"
    style={{ width: size + 32, height: size + 32 }}
  >
    {/* Corner brackets */}
    <span className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-navy" />
    <span className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-navy" />
    <span className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-navy" />
    <span className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-navy" />
    {children}
    {!expired && (
      <div
        className="qr-laser pointer-events-none absolute left-3 right-3 top-4 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent shadow-[0_0_8px_rgba(201,138,18,0.65)]"
        aria-hidden="true"
      />
    )}
    {expired && (
      <div className="absolute inset-0 bg-white/85 flex items-center justify-center text-xs font-mono font-semibold text-oxide">
        TOKEN EXPIRED
      </div>
    )}
  </div>
);

/** Custom hairline editorial Recharts tooltip */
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
    <div className="rounded-md border border-border bg-surface/98 px-3 py-2 shadow-elevated text-xs backdrop-blur-sm">
      {label && <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5 border-b border-border pb-1">{label}</div>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-foreground/80">
              <span className="h-2 w-2 rounded-[2px] shrink-0" style={{ backgroundColor: entry.color || '#0E1A3F' }} />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-foreground tabular-nums">{fmt(Number(entry.value ?? 0))}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Animated SVG Attendance Gauge Ring (matches B.S. Academy pitch identity) */
export const AttendanceRing: React.FC<{ percent: number; size?: number; strokeWidth?: number }> = ({
  percent,
  size = 86,
  strokeWidth = 7,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const stroke = clamped >= 85 ? '#1D6B4B' : clamped >= 75 ? '#C98A12' : '#A62C2B';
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
      <span className="absolute font-mono text-sm font-semibold text-foreground tabular-nums">{clamped}%</span>
    </div>
  );
};
