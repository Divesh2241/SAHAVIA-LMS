import React, { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { AttendanceBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Textarea } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, TODAY_ISO } from '@/lib/utils';

export const ParentAttendancePage: React.FC = () => {
  const { state, getStudentAttendanceStats, submitLeaveRequest } = useApp();
  const parentId = state.session?.userId || 'par-gupta';
  const parent = state.parents.find((p) => p.id === parentId) || state.parents[0];
  const childId = state.session?.activeChildId && parent.childIds.includes(state.session.activeChildId)
    ? state.session.activeChildId
    : parent.childIds[0];
  const child = state.students.find((s) => s.id === childId) || state.students[0];
  const att = getStudentAttendanceStats(child.id);

  const [fromDate, setFromDate] = useState(TODAY_ISO);
  const [toDate, setToDate] = useState(TODAY_ISO);
  const [reason, setReason] = useState('');

  const history = state.attendanceRecords.filter((r) => r.studentId === child.id).sort((a, b) => b.date.localeCompare(a.date));
  const leaves = state.leaveRequests.filter((l) => l.studentId === child.id);

  const submitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    submitLeaveRequest({ studentId: child.id, parentId: parent.id, fromDate, toDate, reason: reason.trim() });
    setReason('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`Attendance & Leave · ${child.fullName}`}
        title="Ward Attendance History"
        description="Track daily presence, review absence alerts, and submit leave requests directly to the class teacher."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Attendance %" value={`${att.percent}%`} accent={att.percent >= 75 ? 'success' : 'danger'} />
        <StatCard label="Present" value={att.present} accent="navy" />
        <StatCard label="Late" value={att.late} accent="gold" />
        <StatCard label="Absent" value={att.absent} accent="danger" />
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2"><CalendarPlus className="h-4 w-4 text-navy dark:text-gold" /><CardTitle>Submit Leave Request</CardTitle></div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={submitLeave} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>From Date</Label><Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></div>
                <div><Label>To Date</Label><Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></div>
              </div>
              <div><Label>Reason</Label><Textarea required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Family function or medical check-up..." /></div>
              <Button type="submit" className="w-full">Send Leave Request</Button>
            </form>

            {leaves.length > 0 && (
              <div className="pt-3 border-t border-border space-y-2 text-xs">
                <div className="font-semibold">Recent Leave Requests</div>
                {leaves.map((l) => (
                  <div key={l.id} className="p-2.5 rounded border border-border flex justify-between gap-2">
                    <div>
                      <div className="font-medium">{formatDateShort(l.fromDate)} – {formatDateShort(l.toDate)}</div>
                      <div className="text-[11px] text-muted-foreground">{l.reason}</div>
                    </div>
                    <Badge tone={l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : 'warning'}>{l.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] uppercase font-semibold text-muted-foreground">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {history.map((r) => {
                  const sub = state.subjects.find((s) => s.id === r.subjectId);
                  return (
                    <tr key={r.id}>
                      <td className="py-2.5 px-4 font-medium">{formatDateShort(r.date)}</td>
                      <td className="py-2.5 px-4">{sub?.name}</td>
                      <td className="py-2.5 px-4 uppercase text-[10px] text-muted-foreground">{r.method}</td>
                      <td className="py-2.5 px-4"><AttendanceBadge status={r.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
