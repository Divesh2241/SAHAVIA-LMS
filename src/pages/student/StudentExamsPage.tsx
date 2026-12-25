import React, { useState } from 'react';
import { FileText, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ReportCardModal } from '@/components/shared/ReportCardModal';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { computeGrade, formatDateShort } from '@/lib/utils';

export const StudentExamsPage: React.FC = () => {
  const { state } = useApp();
  const stuId = state.session?.userId || 'stu-12com-18';
  const student = state.students.find((s) => s.id === stuId) || state.students[0];
  const [reportOpen, setReportOpen] = useState(false);

  const upcoming = state.exams.filter((e) => e.batchId === student.batchId && !e.isPublished);
  const results = state.exams
    .filter((e) => e.batchId === student.batchId && e.isPublished)
    .map((ex) => {
      const mk = state.examMarks.find((m) => m.examId === ex.id && m.studentId === stuId);
      const batchMarks = state.examMarks.filter((m) => m.examId === ex.id);
      const avg = batchMarks.length ? Math.round((batchMarks.reduce((a, b) => a + b.marksObtained, 0) / batchMarks.length / ex.maxMarks) * 100) : 0;
      const pct = mk ? Math.round((mk.marksObtained / ex.maxMarks) * 100) : 0;
      return { ex, mk, avg, pct, grade: computeGrade(pct) };
    });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Examinations & Results"
        title="My Assessments & Report Card"
        description="Only your private scores and aggregate batch averages are visible here."
        actions={
          <Button size="sm" onClick={() => setReportOpen(true)}>
            <FileText className="h-3.5 w-3.5" /> Printable Report Card
          </Button>
        }
      />

      <div className="rounded-md border border-border bg-surface-muted/50 px-4 py-2.5 text-xs text-muted-foreground flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
        <span>Privacy Guaranteed: Peer marks are strictly hidden under role-based access control.</span>
      </div>

      {upcoming.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Upcoming Scheduled Tests</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {upcoming.map((ex) => (
              <div key={ex.id} className="p-3 rounded-md border border-border flex justify-between gap-2">
                <div>
                  <div className="font-semibold">{ex.title}</div>
                  <div className="text-muted-foreground">{ex.syllabusNote || ex.examType}</div>
                </div>
                <div className="text-right">
                  <Badge tone="gold">{formatDateShort(ex.examDate)}</Badge>
                  <div className="text-[10px] text-muted-foreground mt-1">Max {ex.maxMarks} marks</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] uppercase font-semibold text-muted-foreground">
                <th className="py-3 px-4">Examination</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">My Score</th>
                <th className="py-3 px-4 text-right">Batch Avg</th>
                <th className="py-3 px-4 text-center">Grade</th>
                <th className="py-3 px-4">Teacher Remark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {results.map(({ ex, mk, avg, pct, grade }) => (
                <tr key={ex.id} className="hover:bg-surface-muted/40">
                  <td className="py-3 px-4 font-semibold">{ex.title}</td>
                  <td className="py-3 px-4 text-muted-foreground">{formatDateShort(ex.examDate)}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {mk ? `${mk.marksObtained} / ${ex.maxMarks} (${pct}%)` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-muted-foreground">{avg}%</td>
                  <td className="py-3 px-4 text-center"><Badge tone={grade.passed ? 'success' : 'danger'}>{grade.grade}</Badge></td>
                  <td className="py-3 px-4 text-muted-foreground max-w-xs">{mk?.teacherRemark || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ReportCardModal open={reportOpen} onClose={() => setReportOpen(false)} studentId={stuId} />
    </div>
  );
};
