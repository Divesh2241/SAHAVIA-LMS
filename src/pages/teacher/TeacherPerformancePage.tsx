import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FileText } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ReportCardModal } from '@/components/shared/ReportCardModal';
import { LedgerTooltip } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';

export const TeacherPerformancePage: React.FC = () => {
  const { state, getStudentAttendanceStats } = useApp();
  const [batchId, setBatchId] = useState('batch-12-com');
  const [reportId, setReportId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const students = state.students.filter((s) => s.batchId === batchId).sort((a, b) => a.rollNo - b.rollNo);
    const exams = state.exams.filter((e) => e.batchId === batchId && e.isPublished);
    return students.map((stu) => {
      const att = getStudentAttendanceStats(stu.id);
      const marks = state.examMarks.filter((m) => m.studentId === stu.id && exams.some((e) => e.id === m.examId));
      const avg = marks.length
        ? Math.round(marks.reduce((a, m) => {
            const ex = exams.find((e) => e.id === m.examId)!;
            return a + (m.marksObtained / ex.maxMarks) * 100;
          }, 0) / marks.length)
        : 0;
      return { stu, att, avg, roll: `#${stu.rollNo}` };
    });
  }, [batchId, state, getStudentAttendanceStats]);

  const chartData = rows.map((r) => ({ name: r.roll, score: r.avg, attendance: r.att.percent }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Faculty Analytics"
        title="Batch Student Performance"
        description="Compare academic averages and attendance rates across your batch. Strictly visible to authorized faculty & admin only."
        actions={
          <Select className="w-56" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
            {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
        }
      />

      <Card>
        <CardHeader><CardTitle>Score % vs Attendance % by Roll Number</CardTitle></CardHeader>
        <CardContent className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip
                content={<LedgerTooltip format="pct" />}
                cursor={{ fill: 'rgba(30, 36, 48, 0.045)' }}
              />
              <Bar dataKey="score" name="Avg Marks" fill="#1E2640" radius={[4, 4, 0, 0]} />
              <Bar dataKey="attendance" name="Attendance" fill="#DC9750" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] uppercase font-semibold text-muted-foreground">
                <th className="py-3 px-4">Roll / Student</th>
                <th className="py-3 px-4 text-right">Attendance</th>
                <th className="py-3 px-4 text-right">Avg Marks</th>
                <th className="py-3 px-4">Suggested Standing</th>
                <th className="py-3 px-4 text-right">Report Card</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ stu, att, avg }) => (
                <tr key={stu.id} className="hover:bg-surface-muted/40">
                  <td className="py-3 px-4 font-semibold">#{stu.rollNo} · {stu.fullName}</td>
                  <td className="py-3 px-4 text-right"><Badge tone={att.percent >= 80 ? 'success' : att.percent >= 75 ? 'warning' : 'danger'}>{att.percent}%</Badge></td>
                  <td className="py-3 px-4 text-right tabular-nums font-semibold">{avg}%</td>
                  <td className="py-3 px-4">
                    <Badge tone={avg >= 80 ? 'success' : avg >= 55 ? 'navy' : 'danger'}>
                      {avg >= 80 ? 'On Track' : avg >= 55 ? 'Steady' : 'Extra Coaching Suggested'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => setReportId(stu.id)}>
                      <FileText className="h-3.5 w-3.5" /> Open
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ReportCardModal open={Boolean(reportId)} onClose={() => setReportId(null)} studentId={reportId || ''} />
    </div>
  );
};
