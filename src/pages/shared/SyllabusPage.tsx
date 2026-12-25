import React, { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Card, CardContent, CardHeader, CardTitle, ProgressBar, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { SyllabusChapter } from '@/types/domain';

export const SyllabusPage: React.FC = () => {
  const { state, toggleSyllabusTopic, updateSyllabusStatus } = useApp();
  const role = state.session?.role || 'student';
  const canEdit = role === 'admin' || role === 'teacher';
  const [batchFilter, setBatchFilter] = useState('all');

  const chapters = state.syllabus.filter((c) => batchFilter === 'all' || c.batchId === batchFilter);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Curriculum · Class → Subject → Units → Chapters → Topics"
        title="Syllabus Progress Tracker"
        description={canEdit ? 'Tick topics or update chapter status — synced live with Student and Parent portals.' : 'Monitor chapter-wise syllabus completion across batches.'}
        actions={
          <Select className="w-56" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
            <option value="all">All Batches</option>
            {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
        }
      />

      <div className="grid md:grid-cols-2 gap-4">
        {chapters.map((ch) => {
          const sub = state.subjects.find((s) => s.id === ch.subjectId);
          const batch = state.batches.find((b) => b.id === ch.batchId);
          const done = ch.topics.filter((t) => t.completed).length;
          const pct = ch.topics.length ? Math.round((done / ch.topics.length) * 100) : 0;
          return (
            <Card key={ch.id}>
              <CardHeader>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-burgundy">{ch.unitName} · {batch?.code}</div>
                  <CardTitle className="mt-0.5 truncate">Ch {ch.chapterNo}: {ch.title}</CardTitle>
                  <p className="text-[11px] text-muted-foreground">{sub?.name}</p>
                </div>
                {canEdit ? (
                  <Select
                    className="w-32 h-8 text-xs"
                    value={ch.status}
                    onChange={(e) => updateSyllabusStatus(ch.id, e.target.value as SyllabusChapter['status'])}
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="revised">Revised</option>
                  </Select>
                ) : (
                  <Badge tone={ch.status === 'completed' || ch.status === 'revised' ? 'success' : 'warning'}>{ch.status.replace('_', ' ')}</Badge>
                )}
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{done}/{ch.topics.length} topics completed</span>
                    <span className="font-semibold tabular-nums">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} tone={pct === 100 ? 'success' : 'navy'} />
                </div>
                <div className="space-y-1.5">
                  {ch.topics.map((t) => (
                    <button
                      key={t.id}
                      disabled={!canEdit}
                      onClick={() => canEdit && toggleSyllabusTopic(ch.id, t.id)}
                      className="w-full flex items-center gap-2 text-left py-1 rounded hover:bg-surface-muted/60 px-1.5 disabled:cursor-default"
                    >
                      {t.completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      )}
                      <span className={t.completed ? 'line-through text-muted-foreground' : 'text-foreground'}>{t.name}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
