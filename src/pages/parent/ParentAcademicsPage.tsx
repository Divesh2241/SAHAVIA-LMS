import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Compass, FileText } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ReportCardModal } from '@/components/shared/ReportCardModal';
import { LedgerTooltip } from '@/components/shared/StudioPrimitives';
import { SubmissionBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { computeGrade, formatDateShort } from '@/lib/utils';

export const ParentAcademicsPage: React.FC = () => {
  const { state } = useApp();
  const [reportOpen, setReportOpen] = useState(false);

  const parentId = state.session?.userId || 'par-gupta';
  const parent = state.parents.find((p) => p.id === parentId) || state.parents[0];
  const childId = state.session?.activeChildId && parent.childIds.includes(state.session.activeChildId)
    ? state.session.activeChildId
    : parent.childIds[0];
  const child = state.students.find((s) => s.id === childId) || state.students[0];

  const results = state.exams
    .filter((e) => e.batchId === child.batchId && e.isPublished)
    .map((ex) => {
      const mk = state.examMarks.find((m) => m.examId === ex.id && m.studentId === child.id);
      const sub = state.subjects.find((s) => s.id === ex.subjectId);
      const bMarks = state.examMarks.filter((m) => m.examId === ex.id);
      const avg = bMarks.length ? Math.round((bMarks.reduce((a, b) => a + b.marksObtained, 0) / bMarks.length / ex.maxMarks) * 100) : 0;
      const pct = mk ? Math.round((mk.marksObtained / ex.maxMarks) * 100) : 0;
      return { ex, sub, mk, avg, pct, grade: computeGrade(pct) };
    })
    .filter((r) => Boolean(r.mk));

  const sortedByScore = [...results].sort((a, b) => b.pct - a.pct);
  const strongest = sortedByScore[0];
  const weakest = sortedByScore[sortedByScore.length - 1];

  const chartData = results.map((r) => ({ subject: r.sub?.name || '', ward: r.pct, batchAvg: r.avg }));
  const subs = state.submissions.filter((s) => s.studentId === child.id);
  const recs = state.recordedClasses.filter((r) => r.batchId === child.batchId);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`Academic Progress · ${child.fullName}`}
        title="Marks, Growth & Catch-Up Status"
        description="Monitor subject strengths, teacher remarks, homework grades, and missed-class revision completion."
        actions={
          <Button size="sm" onClick={() => setReportOpen(true)}>
            <FileText className="h-3.5 w-3.5" /> Printable Report Card
          </Button>
        }
      />

      <div className="grid md:grid-cols-2 gap-4">
        {strongest && (
          <Card className="p-4 border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">Strongest Subject</div>
            <div className="font-display text-2xl font-semibold mt-1">{strongest.sub?.name} — {strongest.pct}%</div>
            <p className="text-xs text-muted-foreground mt-1">{strongest.mk?.teacherRemark}</p>
          </Card>
        )}
        {weakest && (
          <Card className="p-4 border-gold-200 bg-gold-50/50 dark:bg-gold/10">
            <div className="text-[11px] font-semibold uppercase text-gold-700 dark:text-gold-200 flex items-center gap-1">
              <Compass className="h-3 w-3" /> Suggested Focus Area
            </div>
            <div className="font-display text-2xl font-semibold mt-1">{weakest.sub?.name} — {weakest.pct}%</div>
            <p className="text-xs text-muted-foreground mt-1">Suggestion: Extra 20 mins daily revision + recorded lecture recap advised (not a diagnosis).</p>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle>Subject Marks vs Batch Average (%)</CardTitle></CardHeader>
        <CardContent className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="subject" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip
                content={<LedgerTooltip format="pct" />}
                cursor={{ fill: 'rgba(24, 24, 23, 0.045)' }}
              />
              <Bar dataKey="ward" name={child.fullName} fill="#181817" radius={[2, 2, 0, 0]} />
              <Bar dataKey="batchAvg" name="Batch Avg" fill="#C87143" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader><CardTitle>Homework Evaluation Log</CardTitle></CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {subs.map((s) => {
              const asg = state.assignments.find((a) => a.id === s.assignmentId);
              if (!asg) return null;
              return (
                <div key={s.id} className="p-3 rounded border border-border space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold">{asg.title}</span>
                    <SubmissionBadge status={s.status} />
                  </div>
                  <div className="text-muted-foreground flex justify-between">
                    <span>Due {formatDateShort(asg.dueDate)}</span>
                    {typeof s.marksObtained === 'number' && <strong>{s.marksObtained}/{asg.maxMarks}</strong>}
                  </div>
                  {s.feedback && <p className="text-emerald-800 dark:text-emerald-300">“{s.feedback}”</p>}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Catch-Up Learning Progress</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            {recs.map((rec) => {
              const p = state.recoveryProgress.find((x) => x.studentId === child.id && x.recordingId === rec.id);
              return (
                <div key={rec.id} className="p-3 rounded border border-border space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold">{rec.title}</span>
                    <Badge tone={p?.completed ? 'success' : p ? 'warning' : 'neutral'}>
                      {p?.completed ? 'Completed' : p ? `${p.watchPercent}% watched` : 'Pending'}
                    </Badge>
                  </div>
                  <ProgressBar value={p?.watchPercent || 0} tone={p?.completed ? 'success' : 'gold'} />
                  <div className="text-[11px] text-muted-foreground">
                    Revision Quiz: {p?.quizCompleted ? `Completed (${p.quizScore}%)` : 'Not attempted yet'}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <ReportCardModal open={reportOpen} onClose={() => setReportOpen(false)} studentId={child.id} />
    </div>
  );
};
