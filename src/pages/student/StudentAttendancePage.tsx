import React, { useState } from 'react';
import { QrCode } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { AttendanceBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, TODAY_ISO } from '@/lib/utils';

export const StudentAttendancePage: React.FC = () => {
  const { state, getStudentAttendanceStats, submitStudentQrScan } = useApp();
  const stuId = state.session?.userId || 'stu-12com-18';
  const student = state.students.find((s) => s.id === stuId) || state.students[0];
  const att = getStudentAttendanceStats(student.id);

  const activeSession = state.attendanceSessions.find(
    (s) => s.batchId === student.batchId && s.date === TODAY_ISO && !s.isLocked
  );
  const [tokenInput, setTokenInput] = useState(activeSession?.qrToken || '');
  const [scanMsg, setScanMsg] = useState<string | null>(null);

  const history = state.attendanceRecords
    .filter((r) => r.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleQrCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) {
      setScanMsg('No open QR session right now for your batch.');
      return;
    }
    const res = submitStudentQrScan(activeSession.id, student.id, tokenInput || activeSession.qrToken || '');
    setScanMsg(res.message);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Attendance & QR Check-In"
        title="My Attendance Record"
        description="Track your daily presence and submit dynamic QR check-in requests for teacher verification."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Attendance Rate" value={`${att.percent}%`} accent={att.percent >= 75 ? 'success' : 'danger'} />
        <StatCard label="Present Days" value={att.present} accent="navy" />
        <StatCard label="Late Arrivals" value={att.late} accent="gold" />
        <StatCard label="Absences" value={att.absent} accent={att.absent > 2 ? 'danger' : 'burgundy'} />
      </div>

      {/* Simulated QR Check-In Box */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2"><QrCode className="h-4 w-4 text-navy dark:text-gold" /><CardTitle>Dynamic QR Attendance Check-In (Demo Simulator)</CardTitle></div>
          <Badge tone={activeSession ? 'success' : 'neutral'}>{activeSession ? 'Session Open' : 'No Open Session'}</Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleQrCheckIn} className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <Label>Active Class QR Token</Label>
              <Input
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder={activeSession?.qrToken || 'Enter code displayed by teacher'}
              />
            </div>
            <Button type="submit" disabled={!activeSession}>
              <QrCode className="h-4 w-4" /> Submit QR Request
            </Button>
          </form>
          {scanMsg && <p className="text-xs text-navy dark:text-gold mt-2.5 font-medium">{scanMsg}</p>}
          <p className="text-[11px] text-muted-foreground mt-2">Attendance remains pending until your teacher verifies it in the Teacher Attendance queue.</p>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] uppercase font-semibold text-muted-foreground">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Marked By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {history.map((r) => {
                const sub = state.subjects.find((s) => s.id === r.subjectId);
                return (
                  <tr key={r.id} className="hover:bg-surface-muted/40">
                    <td className="py-2.5 px-4 font-medium">{formatDateShort(r.date)}</td>
                    <td className="py-2.5 px-4">{sub?.name}</td>
                    <td className="py-2.5 px-4"><Badge tone="neutral" className="uppercase">{r.method}</Badge></td>
                    <td className="py-2.5 px-4"><AttendanceBadge status={r.status} /></td>
                    <td className="py-2.5 px-4 text-muted-foreground">{r.markedBy}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
