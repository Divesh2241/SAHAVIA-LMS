import React from 'react';
import { BookOpen, User } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Card, CardContent, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';

export const StudentClassesPage: React.FC = () => {
  const { state } = useApp();
  const stuId = state.session?.userId || 'stu-12com-18';
  const student = state.students.find((s) => s.id === stuId) || state.students[0];
  const batch = state.batches.find((b) => b.id === student.batchId);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${batch?.name || ''} · ${batch?.room || ''}`}
        title="My Classes & Syllabus Progress"
        description="View enrolled subjects, assigned faculty, and chapter-wise completion progress."
      />

      <div className="grid md:grid-cols-2 gap-4">
        {(batch?.subjectIds || []).map((sid) => {
          const sub = state.subjects.find((x) => x.id === sid);
          if (!sub) return null;
          const teacher = state.teachers.find((t) => t.subjectIds.includes(sid));
          const chaps = state.syllabus.filter((c) => c.subjectId === sid && c.batchId === student.batchId);
          const allTopics = chaps.flatMap((c) => c.topics);
          const done = allTopics.filter((t) => t.completed).length;
          const pct = allTopics.length ? Math.round((done / allTopics.length) * 100) : 65;
          return (
            <Card key={sid}>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-navy dark:text-gold" />
                    <h3 className="font-semibold text-sm">{sub.name}</h3>
                  </div>
                  <Badge tone="navy">{sub.code}</Badge>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <User className="h-3.5 w-3.5" /> {teacher?.fullName || 'Faculty'} · {sub.weeklyLectures} lectures/week
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Syllabus Progress</span>
                    <span className="font-semibold tabular-nums">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} tone={pct >= 80 ? 'success' : 'navy'} />
                </div>
                {chaps.length > 0 && (
                  <div className="pt-2 border-t border-border space-y-1">
                    {chaps.map((c) => (
                      <div key={c.id} className="flex justify-between gap-2 text-[11px]">
                        <span className="truncate">Ch {c.chapterNo}: {c.title}</span>
                        <Badge tone={c.status === 'completed' || c.status === 'revised' ? 'success' : 'warning'}>{c.status.replace('_', ' ')}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
