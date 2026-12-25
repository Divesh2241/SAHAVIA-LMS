import React, { useMemo } from 'react';
import { AlertCircle, BookOpen, Info, Lightbulb, Radar, TrendingDown } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Card, CardContent, CardHeader, CardTitle, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';

export const InsightsPage: React.FC = () => {
  const { state, getStudentAttendanceStats } = useApp();

  const insights = useMemo(() => {
    const scored = state.students.map((stu) => {
      const att = getStudentAttendanceStats(stu.id);
      const stuMarks = state.examMarks.filter((m) => m.studentId === stu.id);
      const avgPct = stuMarks.length
        ? Math.round(
            stuMarks.reduce((a, m) => {
              const ex = state.exams.find((e) => e.id === m.examId);
              return a + (ex ? (m.marksObtained / ex.maxMarks) * 100 : 0);
            }, 0) / stuMarks.length
          )
        : 75;

      // Detect weakest subject
      let weakestSub = '';
      let weakestPct = 101;
      stuMarks.forEach((m) => {
        const ex = state.exams.find((e) => e.id === m.examId);
        if (!ex) return;
        const pct = Math.round((m.marksObtained / ex.maxMarks) * 100);
        if (pct < weakestPct) {
          weakestPct = pct;
          weakestSub = state.subjects.find((s) => s.id === ex.subjectId)?.name || '';
        }
      });

      const riskScore = (att.percent < 65 ? 50 : att.percent < 75 ? 30 : 0) + (avgPct < 45 ? 45 : avgPct < 60 ? 25 : 0);
      return { stu, att, avgPct, weakestSub, weakestPct, riskScore };
    });

    const needingAttention = scored.filter((x) => x.riskScore >= 25).sort((a, b) => b.riskScore - a.riskScore).slice(0, 10);

    // Subject difficulty snapshot
    const subAgg: Record<string, { name: string; sum: number; count: number }> = {};
    state.examMarks.forEach((m) => {
      const ex = state.exams.find((e) => e.id === m.examId);
      if (!ex) return;
      const s = state.subjects.find((x) => x.id === ex.subjectId);
      if (!s) return;
      if (!subAgg[s.id]) subAgg[s.id] = { name: `${s.name} (Cl ${s.classLevel})`, sum: 0, count: 0 };
      subAgg[s.id].sum += (m.marksObtained / ex.maxMarks) * 100;
      subAgg[s.id].count++;
    });
    const weakSubjects = Object.values(subAgg)
      .map((x) => ({ name: x.name, avg: Math.round(x.sum / x.count) }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 5);

    return { needingAttention, weakSubjects };
  }, [state, getStudentAttendanceStats]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Performance Analytics · Rule-Based Radar"
        title="Academic Radar & Suggestions"
        description="Deterministic rule-based analysis highlighting students who may benefit from extra attention, weaker subjects, and revision clinics."
      />

      {/* Explicit Disclaimer */}
      <div className="rounded-lg border border-gold-200 bg-gold-50/80 dark:bg-gold/10 dark:border-gold/30 px-4 py-3 text-xs text-gold-700 dark:text-gold-200 flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Suggestion Notice:</strong> All signals below are <em>deterministic rule-based suggestions</em> computed from sandbox attendance and exam scores — not a definitive academic or psychological diagnosis. Always combine with faculty judgement and parent dialogue.
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Radar className="h-4 w-4 text-burgundy" />
              <CardTitle>Students Suggested for Proactive Check-In</CardTitle>
            </div>
            <Badge tone="danger">{insights.needingAttention.length} Flagged</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.needingAttention.map(({ stu, att, avgPct, weakestSub, weakestPct, riskScore }) => {
              const batch = state.batches.find((b) => b.id === stu.batchId);
              return (
                <div key={stu.id} className="p-3.5 rounded-lg border border-border bg-surface-muted/30 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-semibold text-sm text-foreground">{stu.fullName}</span>
                      <span className="text-muted-foreground ml-2">{batch?.code} · Roll #{stu.rollNo}</span>
                    </div>
                    <Badge tone={riskScore >= 60 ? 'danger' : 'warning'}>
                      <AlertCircle className="h-3 w-3" /> Suggested Priority: {riskScore >= 60 ? 'High' : 'Moderate'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-4 text-[11px] tabular-nums">
                    <span>Attendance: <strong className={att.percent < 75 ? 'text-red-700' : 'text-foreground'}>{att.percent}%</strong></span>
                    <span>Avg Marks: <strong className={avgPct < 50 ? 'text-red-700' : 'text-foreground'}>{avgPct}%</strong></span>
                    {weakestSub && <span>Weakest Subject: <strong>{weakestSub} ({weakestPct}%)</strong></span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-navy dark:text-gold bg-navy-50/70 dark:bg-gold/10 rounded px-2.5 py-1.5">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Suggestion: Assign remedial worksheet in {weakestSub || 'core chapter'}, link catch-up recording, and schedule a brief parent check-in.
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-burgundy" />
                <CardTitle>Subjects with Lowest Avg Scores</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {insights.weakSubjects.map((ws) => (
                <div key={ws.name} className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">{ws.name}</span>
                    <span className="font-semibold tabular-nums">{ws.avg}% avg</span>
                  </div>
                  <ProgressBar value={ws.avg} tone={ws.avg < 60 ? 'danger' : ws.avg < 72 ? 'gold' : 'navy'} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-navy dark:text-gold" />
                <CardTitle>Recommended Revision Actions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs text-muted-foreground leading-relaxed">
              <p>• Schedule a 45-minute weekend doubt clinic for students with under 60% in Economics & Physics numericals.</p>
              <p>• Pair Catch-Up Learning sample quizzes with every missed attendance alert to prevent cumulative knowledge gaps.</p>
              <p>• Share printed progress cards during the 02 Jan 2027 PTM for students below the 75% attendance threshold.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
