import React, { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Lock, Search, Send } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { AttendanceRing } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, Input, Modal, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_CALENDAR_DAYS, TMS_TODAY, TmsAttendanceStatus } from '@/data/tmsSeed';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const TmsAttendancePage: React.FC = () => {
  const { state, markAttendance, markBatchAllPresent, shareAbsenteesWithParents } = useTms();
  const [date, setDate] = useState(TMS_TODAY);
  const [batchFilter, setBatchFilter] = useState('batch-12-com');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [sharePreview, setSharePreview] = useState<string | null>(null);

  const canMark = state.activeRole === 'admin' || state.activeRole === 'teacher';

  const getEntry = (studentId: string) =>
    state.attendance.find((a) => a.studentId === studentId && a.date === date);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students
      .filter((s) => batchFilter === 'all' || s.batchId === batchFilter)
      .filter((s) => !q || s.fullName.toLowerCase().includes(q) || String(s.rollNo).includes(q))
      .map((stu) => ({ stu, entry: getEntry(stu.id) }));
  }, [state.students, state.attendance, batchFilter, search, date]);

  const PAGE_SIZE = 25;
  const visibleRows = useMemo(() => {
    if (showAll) return rows;
    const safePage = Math.min(page, Math.max(1, Math.ceil(rows.length / PAGE_SIZE)));
    return rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  }, [rows, page, showAll]);

  const absentees = rows.filter((r) => r.entry?.status === 'absent');

  if (!canMark) {
    if (state.activeRole === 'parent') {
      const ward = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];
      const history = state.attendance
        .filter((a) => a.studentId === ward.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      const attended = history.filter((a) => a.status === 'present' || a.status === 'late').length;
      const pct = history.length ? Math.round((attended / history.length) * 100) : 100;
      return (
        <div className="space-y-6">
          <PageHeader
            eyebrow={`Read-Only Ward Log · ${ward.fullName}`}
            title="Attendance History"
            description="Every day's status and exact arrival time marked by faculty (editing is restricted to Teachers & Admin)."
          />
          <Card className="p-6 flex flex-col sm:flex-row items-center gap-6">
            <AttendanceRing percent={pct} size={96} strokeWidth={7} />
            <div className="text-center sm:text-left space-y-1">
              <div className="font-display text-xl font-medium text-foreground">
                {attended} of {history.length} classes attended
              </div>
              <div className="text-[13px] text-muted-foreground">
                Absent alerts are shared automatically to App &amp; WhatsApp (Demo).
              </div>
            </div>
          </Card>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-[13.5px]">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <th className="py-3.5 px-6">Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Arrived At</th>
                    <th className="py-3.5 px-6 text-right">Marked By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {history.map((h) => (
                    <tr key={h.date} className="hover:bg-surface-muted/35">
                      <td className="py-3.5 px-6 font-medium tabular-nums">{h.date}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone={h.status === 'absent' ? 'danger' : h.status === 'late' ? 'warning' : h.status === 'leave' ? 'info' : 'success'}>
                          {h.status.charAt(0).toUpperCase() + h.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-muted-foreground">{h.arrivalTime || '—'}</td>
                      <td className="py-3.5 px-6 text-right text-muted-foreground">{h.markedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      );
    }

    return (
      <Card className="p-12 text-center space-y-2.5">
        <Lock className="h-7 w-7 text-copper mx-auto" />
        <h2 className="font-display text-xl font-medium">Teacher &amp; Admin Only</h2>
        <p className="text-[13.5px] text-muted-foreground">Attendance is marked solely by faculty with exact arrival time.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${rows.length} students · ${absentees.length} absent on selected date`}
        title="Attendance"
        description="Mark present, absent, late, or leave with arrival timestamps and notify absent parents."
        actions={
          <>
            <Button variant="outline" onClick={() => markBatchAllPresent(batchFilter, date)}>
              <CheckCircle2 className="h-4 w-4 text-verdigris" /> Mark All Present
            </Button>
            {absentees.length > 0 && (
              <Button onClick={() => setSharePreview(shareAbsenteesWithParents(date, absentees.map((x) => x.stu.id)))}>
                <Send className="h-3.5 w-3.5" /> Notify {absentees.length} Parents
              </Button>
            )}
          </>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9 bg-surface" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search student or roll number..." />
        </div>
        <Select className="sm:w-56 bg-surface" value={batchFilter} onChange={(e) => { setBatchFilter(e.target.value); setPage(1); }}>
          <option value="all">All 100 Students</option>
          {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
        <Select className="sm:w-44 bg-surface" value={date} onChange={(e) => setDate(e.target.value)}>
          {TMS_CALENDAR_DAYS.map((d) => <option key={d.date} value={d.date}>{d.label}, {d.day} Dec</option>)}
        </Select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-border bg-surface-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="py-3.5 px-6">Student</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Arrived At</th>
                <th className="py-3.5 px-6 text-right">Parent Notice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleRows.map(({ stu, entry }) => {
                const status = entry?.status || 'present';
                const btns: { k: TmsAttendanceStatus; label: string; cls: string }[] = [
                  { k: 'present', label: 'P', cls: 'bg-verdigris text-white border-verdigris' },
                  { k: 'absent', label: 'A', cls: 'bg-oxide text-white border-oxide' },
                  { k: 'late', label: 'L', cls: 'bg-copper text-white border-copper' },
                  { k: 'leave', label: 'Lv', cls: 'bg-ink text-white border-ink' },
                ];
                return (
                  <tr key={stu.id} className={cn('hover:bg-surface-muted/35', status === 'absent' && 'bg-oxide-50/40 dark:bg-red-950/15')}>
                    <td className="py-3.5 px-6">
                      <div className="font-medium text-foreground">
                        <span className="text-muted-foreground mr-2.5 tabular-nums text-[12px]">{String(stu.rollNo).padStart(2, '0')}</span>
                        {stu.fullName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex rounded-[3px] border border-border overflow-hidden">
                        {btns.map((b) => (
                          <button
                            key={b.k}
                            onClick={() => markAttendance(stu.id, date, b.k)}
                            title={b.k}
                            className={cn(
                              'w-10 h-8 text-[12px] font-semibold transition-colors border-r border-border last:border-r-0',
                              status === b.k ? b.cls : 'bg-surface text-muted-foreground hover:bg-surface-muted'
                            )}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {status === 'present' || status === 'late' ? (
                        <Input
                          className="h-8 w-28 text-[12.5px] tabular-nums"
                          value={entry?.arrivalTime || ''}
                          placeholder="08:30 AM"
                          onChange={(e) => markAttendance(stu.id, date, status, e.target.value)}
                        />
                      ) : (
                        <span className="text-muted-foreground text-[12.5px]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      {status === 'absent' ? (
                        entry?.sharedWithParent ? (
                          <Badge tone="success">Sent</Badge>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSharePreview(shareAbsenteesWithParents(date, [stu.id]))}
                          >
                            Send Alert
                          </Button>
                        )
                      ) : (
                        <span className="text-[12.5px] text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          total={rows.length}
          page={page}
          pageSize={PAGE_SIZE}
          showAll={showAll}
          onPageChange={setPage}
          onToggleShowAll={() => setShowAll((v) => !v)}
        />
      </Card>

      <Modal
        open={Boolean(sharePreview)}
        onClose={() => setSharePreview(null)}
        title="Absentee Notice Sent to Parent (App + WhatsApp Demo)"
        footer={
          <>
            <Button variant="outline" onClick={() => {
              navigator.clipboard?.writeText(sharePreview || '').catch(() => {});
              toast.success('Copied WhatsApp message');
            }}>
              <Copy className="h-3.5 w-3.5" /> Copy Text
            </Button>
            <Button onClick={() => setSharePreview(null)}>Done</Button>
          </>
        }
      >
        <div className="rounded-[3px] border border-border bg-surface-muted/50 p-4 text-[13.5px] whitespace-pre-line leading-relaxed max-h-72 overflow-y-auto">
          {sharePreview}
        </div>
      </Modal>
    </div>
  );
};
