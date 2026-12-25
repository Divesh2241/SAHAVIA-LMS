import React, { useState } from 'react';
import { BookOpen, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar, Tabs } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort } from '@/lib/utils';

export const AcademicsPage: React.FC = () => {
  const { state, publishExamResults } = useApp();
  const [tab, setTab] = useState('exams');

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Academics · Curriculum & Assessments"
        title="Subjects, Exams & Syllabus Overview"
        description="Unified academic governance across Classes 9–12 — monitor examination publishing, subject catalog, and batch-wise syllabus velocity."
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'exams', label: 'Examinations & Results', count: state.exams.length },
          { key: 'subjects', label: 'Subjects Catalog', count: state.subjects.length },
          { key: 'syllabus', label: 'Batch Syllabus Compare', count: state.batches.length },
        ]}
      />

      {tab === 'exams' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4">Examination</th>
                  <th className="py-3 px-4">Batch / Subject</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Avg Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.exams.map((ex) => {
                  const batch = state.batches.find((b) => b.id === ex.batchId);
                  const sub = state.subjects.find((s) => s.id === ex.subjectId);
                  const marks = state.examMarks.filter((m) => m.examId === ex.id);
                  const avg = marks.length
                    ? Math.round((marks.reduce((a, m) => a + m.marksObtained, 0) / marks.length / ex.maxMarks) * 100)
                    : null;
                  return (
                    <tr key={ex.id} className="hover:bg-surface-muted/40">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-foreground">{ex.title}</div>
                        <div className="text-[11px] text-muted-foreground">Max {ex.maxMarks} marks · Pass {ex.passingMarks}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge tone="navy">{batch?.code}</Badge> <span className="ml-1">{sub?.name}</span>
                      </td>
                      <td className="py-3 px-4">{ex.examType}</td>
                      <td className="py-3 px-4 text-muted-foreground">{formatDateShort(ex.examDate)}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">{avg !== null ? `${avg}%` : '—'}</td>
                      <td className="py-3 px-4">
                        <Badge tone={ex.isPublished ? 'success' : 'warning'}>
                          {ex.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!ex.isPublished ? (
                          <Button size="sm" onClick={() => publishExamResults(ex.id)}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                          </Button>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">{marks.length} graded</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'subjects' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {state.subjects.map((sub) => (
            <Card key={sub.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-navy dark:text-gold" />
                  <h3 className="text-sm font-semibold">{sub.name}</h3>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Class {sub.classLevel} · {sub.stream} · {sub.department}</p>
              </div>
              <div className="text-right shrink-0">
                <Badge tone="navy">{sub.code}</Badge>
                <div className="text-[10px] text-muted-foreground mt-1">{sub.weeklyLectures} lec/wk</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'syllabus' && (
        <div className="grid md:grid-cols-2 gap-4">
          {state.batches.map((b) => {
            const chapters = state.syllabus.filter((c) => c.batchId === b.id);
            const allTopics = chapters.flatMap((c) => c.topics);
            const done = allTopics.filter((t) => t.completed).length;
            const pct = allTopics.length ? Math.round((done / allTopics.length) * 100) : 0;
            return (
              <Card key={b.id}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-navy dark:text-gold" />
                    <CardTitle>{b.name}</CardTitle>
                  </div>
                  <Badge tone="gold">{pct}% Done</Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <ProgressBar value={pct} tone={pct >= 75 ? 'success' : 'navy'} />
                  <div className="text-muted-foreground">{done} of {allTopics.length} topics completed across {chapters.length} tracked chapters.</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
