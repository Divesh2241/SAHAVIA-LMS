import React, { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Lock, Search, Send } from 'lucide-react';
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

  const absentees = rows.filter((r) => r.entry?.status === 'absent');

  if (!canMark) {
    return (
      <Card className="p-10 text-center space-y-2">
        <Lock className="h-7 w-7 text-gold-600 mx-auto" />
        <h2 className="font-display text-lg">Teacher &amp; Admin Only</h2>
        <p className="text-sm text-muted-foreground">Attendance is marked solely by faculty with exact arrival time.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-foreground">Attendance</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {rows.length} students · {absentees.length} absent on selected date
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => markBatchAllPresent(batchFilter, date)}>
            <CheckCircle2 className="h-4 w-4 text-verdigris" /> Mark All Present
          </Button>
          {absentees.length > 0 && (
            <Button
              size="sm"
              onClick={() => setSharePreview(shareAbsenteesWithParents(date, absentees.map((x) => x.stu.id)))}
            >
              <Send className="h-3.5 w-3.5" /> Notify {absentees.length} Absent Parents
            </Button>
          )}
        </div>
      </div>

      {/* Simple 3-Control Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9 bg-surface" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student..." />
        </div>
        <Select className="sm:w-52 bg-surface" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
          <option value="all">All 100 Students</option>
          {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
        <Select className="sm:w-40 bg-surface" value={date} onChange={(e) => setDate(e.target.value)}>
          {TMS_CALENDAR_DAYS.map((d) => <option key={d.date} value={d.date}>{d.label}, {d.day} Dec</option>)}
        </Select>
      </div>

      {/* Calm, Spacious 4-Column Roster Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                <th className="py-3.5 px-6">Student</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Arrived At</th>
                <th className="py-3.5 px-6 text-right">Parent Notice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ stu, entry }) => {
                const status = entry?.status || 'present';
                const btns: { k: TmsAttendanceStatus; label: string; cls: string }[] = [
                  { k: 'present', label: 'P', cls: 'bg-verdigris text-white border-verdigris' },
                  { k: 'absent', label: 'A', cls: 'bg-oxide text-white border-oxide' },
                  { k: 'late', label: 'L', cls: 'bg-gold text-navy-950 border-gold' },
                  { k: 'leave', label: 'Lv', cls: 'bg-navy text-white border-navy' },
                ];
                return (
                  <tr key={stu.id} className={cn('hover:bg-surface-muted/35', status === 'absent' && 'bg-oxide-50/40 dark:bg-red-950/15')}>
                    <td className="py-3.5 px-6">
                      <div className="font-medium text-foreground">
                        <span className="text-muted-foreground mr-2 tabular-nums">{String(stu.rollNo).padStart(2, '0')}</span>
                        {stu.fullName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex rounded-md border border-border overflow-hidden">
                        {btns.map((b) => (
                          <button
                            key={b.k}
                            onClick={() => markAttendance(stu.id, date, b.k)}
                            title={b.k}
                            className={cn(
                              'w-9 h-8 text-xs font-semibold transition-colors border-r border-border last:border-r-0',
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
                          className="h-8 w-28 text-xs tabular-nums"
                          value={entry?.arrivalTime || ''}
                          placeholder="08:30 AM"
                          onChange={(e) => markAttendance(stu.id, date, status, e.target.value)}
                        />
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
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
                        <span className="text-xs text-muted-foreground">—</span>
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
        title="Absentee Notice Sent to Parent (App + WhatsApp Demo)"
        footer={
          <>
            <Button variant="outline" onClick={() => {
              navigator.clipboard?.writeText(sharePreview || '').catch(() => {});
              toast.success('Copied WhatsApp message!');
            }}>
              <Copy className="h-3.5 w-3.5" /> Copy Text
            </Button>
            <Button onClick={() => setSharePreview(null)}>Done</Button>
          </>
        }
      >
        <div className="rounded-lg border border-border bg-surface-muted/50 p-4 text-sm whitespace-pre-line leading-relaxed max-h-72 overflow-y-auto">
          {sharePreview}
        </div>
      </Modal>
    </div>
  );
};
