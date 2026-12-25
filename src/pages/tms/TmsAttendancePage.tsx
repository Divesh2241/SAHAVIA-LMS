import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Keyboard,
  Lock,
  Search,
  Share2,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, Input, Modal, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_CALENDAR_DAYS, TMS_TODAY, TmsAttendanceStatus } from '@/data/tmsSeed';
import { cn, formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export const TmsAttendancePage: React.FC = () => {
  const { state, markAttendance, markBatchAllPresent, shareAbsenteesWithParents } = useTms();
  const [date, setDate] = useState(TMS_TODAY);
  const [batchFilter, setBatchFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [onlyAbsent, setOnlyAbsent] = useState(false);
  const [sharePreview, setSharePreview] = useState<string | null>(null);

  const canMark = state.activeRole === 'admin' || state.activeRole === 'teacher';

  const getEntry = (studentId: string) =>
    state.attendance.find((a) => a.studentId === studentId && a.date === date);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students
      .filter((s) => batchFilter === 'all' || s.batchId === batchFilter)
      .filter((s) => !q || s.fullName.toLowerCase().includes(q) || String(s.rollNo).includes(q))
      .map((stu) => ({ stu, entry: getEntry(stu.id) }))
      .filter(({ entry }) => !onlyAbsent || entry?.status === 'absent');
  }, [state.students, state.attendance, batchFilter, search, date, onlyAbsent]);

  const absenteesForDate = useMemo(
    () =>
      state.students
        .filter((s) => batchFilter === 'all' || s.batchId === batchFilter)
        .map((stu) => ({ stu, entry: getEntry(stu.id) }))
        .filter((x) => x.entry?.status === 'absent'),
    [state.students, state.attendance, batchFilter, date]
  );

  const handleShareAll = () => {
    if (!absenteesForDate.length) return;
    const text = shareAbsenteesWithParents(date, absenteesForDate.map((x) => x.stu.id));
    setSharePreview(text);
  };

  if (!canMark) {
    return (
      <Card className="p-8 text-center space-y-2">
        <Lock className="h-8 w-8 text-burgundy mx-auto" />
        <h2 className="font-display text-lg font-bold">Teacher &amp; Admin Only</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          In Tuition Mode (TMS), attendance can only be marked by the Teacher or Admin with exact arrival time. Students cannot self-mark.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Tuition Mode · Marked Only by Teacher / Admin"
        title="Attendance, Arrival Time & Absentees"
        description="Complete 100-student list with exact check-in time ('banda kab aaya'), separate Fees Aayi column, top absentee calendar, and parent sharing."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => markBatchAllPresent(batchFilter, date)}>
              <CheckCircle2 className="h-3.5 w-3.5 text-verdigris" /> Mark All Present
            </Button>
            {absenteesForDate.length > 0 && (
              <Button variant="danger" size="sm" onClick={handleShareAll}>
                <Share2 className="h-3.5 w-3.5" /> Share {absenteesForDate.length} Absentees
              </Button>
            )}
          </>
        }
      />

      {/* TOP CALENDAR STRIP + TODAY'S ABSENTEES */}
      <Card className="p-4 space-y-3 border-red-200 dark:border-red-900/50">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {TMS_CALENDAR_DAYS.map((d) => {
            const count = state.attendance.filter(
              (a) => a.date === d.date && a.status === 'absent' && (batchFilter === 'all' || state.students.find((s) => s.id === a.studentId)?.batchId === batchFilter)
            ).length;
            const active = d.date === date;
            return (
              <button
                key={d.date}
                onClick={() => setDate(d.date)}
                className={cn(
                  'p-2 rounded-md border text-center transition-colors',
                  active ? 'bg-navy text-white border-navy dark:bg-gold dark:text-navy-950' : 'bg-surface border-border hover:bg-surface-muted'
                )}
              >
                <div className={cn('text-[11px]', active ? 'text-white/80 dark:text-navy-950/75' : 'text-muted-foreground')}>{d.label}</div>
                <div className="font-display font-bold text-base">{d.day} Dec</div>
                <div className={cn('text-[10px] font-semibold mt-0.5', active ? 'text-gold dark:text-navy-950' : count > 0 ? 'text-oxide' : 'text-verdigris')}>
                  {count} Absent
                </div>
              </button>
            );
          })}
        </div>

        {absenteesForDate.length > 0 && (
          <div className="rounded-md bg-red-50/80 dark:bg-red-950/25 border border-red-200 dark:border-red-900/50 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-oxide dark:text-red-300 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Today's Absentees ({absenteesForDate.length}) — {date}
              </span>
              <button
                onClick={() => setOnlyAbsent((v) => !v)}
                className="text-xs underline font-semibold text-foreground"
              >
                {onlyAbsent ? 'Show All Students' : 'Filter Only Absentees'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {absenteesForDate.map(({ stu, entry }) => (
                <button
                  key={stu.id}
                  onClick={() => {
                    const msg = shareAbsenteesWithParents(date, [stu.id]);
                    setSharePreview(msg);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#181C26] border border-red-200 dark:border-red-800 text-xs font-medium hover:bg-red-50"
                >
                  <span>{stu.fullName}</span>
                  {entry?.sharedWithParent ? (
                    <span className="text-[10px] text-verdigris font-semibold">✓ Sent</span>
                  ) : (
                    <Share2 className="h-3 w-3 text-oxide" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* FILTER BAR */}
      <Card className="p-3.5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student name or roll no..." />
        </div>
        <Select className="sm:w-52" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
          <option value="all">All 100 Students (11–12)</option>
          {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
        </Select>
        <div className="hidden xl:flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
          <Keyboard className="h-3.5 w-3.5" /> Click row buttons to stamp arrival time
        </div>
      </Card>

      {/* FULL ROSTER LIST WITH ARRIVAL TIME & SEPARATE FEES AAYI COLUMN */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-surface-muted/80 border-b border-border text-left text-[11px] font-semibold uppercase text-muted-foreground">
                <th className="py-3 px-4">Roll &amp; Student</th>
                <th className="py-3 px-3">Batch</th>
                <th className="py-3 px-3">Mark Attendance</th>
                <th className="py-3 px-3">Arrival Time (Kab Aaya)</th>
                <th className="py-3 px-3">Fees Aayi?</th>
                <th className="py-3 px-4 text-right">Parent Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ stu, entry }) => {
                const batch = state.batches.find((b) => b.id === stu.batchId);
                const status = entry?.status || 'present';
                const btns: { k: TmsAttendanceStatus; label: string; cls: string }[] = [
                  { k: 'present', label: 'Present', cls: 'bg-verdigris text-white border-verdigris' },
                  { k: 'absent', label: 'Absent', cls: 'bg-oxide text-white border-oxide' },
                  { k: 'late', label: 'Late', cls: 'bg-gold-600 text-white border-gold-600' },
                  { k: 'leave', label: 'Leave', cls: 'bg-navy-600 text-white border-navy-600' },
                ];
                return (
                  <tr key={stu.id} className={cn('hover:bg-surface-muted/40', status === 'absent' && 'bg-red-50/40 dark:bg-red-950/15')}>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-foreground">
                        <span className="font-mono text-muted-foreground mr-1.5">#{String(stu.rollNo).padStart(2, '0')}</span>
                        {stu.fullName}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{stu.parentName} · {stu.parentPhone}</div>
                    </td>
                    <td className="py-2.5 px-3"><Badge tone="navy">{batch?.code}</Badge></td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1 flex-wrap">
                        {btns.map((b) => (
                          <button
                            key={b.k}
                            onClick={() => markAttendance(stu.id, date, b.k)}
                            className={cn(
                              'px-2 py-1 text-[11px] font-medium rounded border transition-colors',
                              status === b.k ? b.cls : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground'
                            )}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      {status === 'present' || status === 'late' ? (
                        <Input
                          className="h-7 w-28 text-xs font-mono"
                          value={entry?.arrivalTime || ''}
                          placeholder="08:30 AM"
                          onChange={(e) => markAttendance(stu.id, date, status, e.target.value)}
                        />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge tone={stu.feeStatus === 'paid' ? 'success' : stu.feeStatus === 'overdue' ? 'danger' : stu.feeStatus === 'partial' ? 'warning' : 'info'}>
                        {stu.feeStatus === 'paid' ? 'Fees Aayi' : `${stu.feeStatus} (${formatINR(stu.monthlyFee - stu.feePaid)})`}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {status === 'absent' ? (
                        <Button
                          variant={entry?.sharedWithParent ? 'outline' : 'danger'}
                          size="sm"
                          onClick={() => {
                            const text = shareAbsenteesWithParents(date, [stu.id]);
                            setSharePreview(text);
                          }}
                        >
                          <Share2 className="h-3 w-3" /> {entry?.sharedWithParent ? 'Reshare' : 'Share'}
                        </Button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">{entry?.markedBy || '—'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(sharePreview)}
        onClose={() => setSharePreview(null)}
        title="Absentee Details Shared with Parents (Demo)"
        subtitle="Simulated WhatsApp message queued — copy below if sending manually"
        footer={
          <>
            <Button variant="outline" onClick={() => {
              navigator.clipboard?.writeText(sharePreview || '').catch(() => {});
              toast.success('Copied message for WhatsApp!');
            }}>
              <Copy className="h-3.5 w-3.5" /> Copy for WhatsApp
            </Button>
            <Button onClick={() => setSharePreview(null)}>Done</Button>
          </>
        }
      >
        <div className="rounded-md border border-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-xs whitespace-pre-line leading-relaxed text-foreground max-h-80 overflow-y-auto">
          {sharePreview}
        </div>
      </Modal>
    </div>
  );
};
