import React, { useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  FileDown,
  Play,
  PlayCircle,
  Plus,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, Input, Label, Modal, ProgressBar, Select, Textarea } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { RecordedClass } from '@/types/domain';
import { formatDateShort, TODAY_ISO } from '@/lib/utils';
import { toast } from 'sonner';

export const RecordedClassesPage: React.FC = () => {
  const { state, addRecordedClass, updateRecoveryWatch, completeRecoveryQuiz } = useApp();
  const role = state.session?.role || 'student';
  const studentId = role === 'student' ? state.session?.userId || 'stu-12com-18' : 'stu-12com-18';
  const student = state.students.find((s) => s.id === studentId);

  const [watching, setWatching] = useState<RecordedClass | null>(null);
  const [quizTarget, setQuizTarget] = useState<RecordedClass | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [chapterTitle, setChapterTitle] = useState('Chapter 5: Dissolution of Partnership');
  const [batchId, setBatchId] = useState('batch-12-com');
  const [subjectId, setSubjectId] = useState('sub-12-acc');
  const [durationMinutes, setDurationMinutes] = useState(44);
  const [description, setDescription] = useState('Sample lecture walkthrough with solved board illustrations.');

  const missedDates = state.attendanceRecords
    .filter((r) => r.studentId === studentId && r.status === 'absent')
    .map((r) => r.date);

  const visible = role === 'student' && student
    ? state.recordedClasses.filter((r) => r.batchId === student.batchId)
    : state.recordedClasses;

  const canUpload = role === 'admin' || role === 'teacher';

  const submitQuiz = () => {
    if (!quizTarget) return;
    const total = quizTarget.quiz.length;
    const correct = quizTarget.quiz.filter((q) => answers[q.id] === q.correctIndex).length;
    const scorePct = total > 0 ? Math.round((correct / total) * 100) : 100;
    completeRecoveryQuiz(studentId, quizTarget.id, scorePct);
    setQuizTarget(null);
    setAnswers({});
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Catch Up Learning · Missed-Class Recovery (Scenario 5)"
        title="Recorded Classes & Revision Quizzes"
        description="Automatically matches absent sessions with recorded lectures, notes, watch progress, and revision quizzes visible to parents."
        actions={
          canUpload && (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Link Sample Recording
            </Button>
          )
        }
      />

      {role === 'student' && missedDates.length > 0 && (
        <div className="rounded-lg border border-burgundy/30 bg-burgundy-50/70 dark:bg-burgundy/15 px-4 py-3 text-xs flex items-start gap-2.5">
          <BookMarked className="h-4 w-4 text-burgundy shrink-0 mt-0.5" />
          <span>
            <strong>Missed Class Detected ({missedDates.map((d) => formatDateShort(d)).join(', ')}):</strong>{' '}
            Complete the highlighted catch-up lecture and revision quiz below to mark recovery complete for your parents.
          </span>
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((rec) => {
          const b = state.batches.find((x) => x.id === rec.batchId);
          const s = state.subjects.find((x) => x.id === rec.subjectId);
          const t = state.teachers.find((x) => x.id === rec.teacherId);
          const prog = state.recoveryProgress.find((p) => p.studentId === studentId && p.recordingId === rec.id);
          const isMissedMatch = missedDates.includes(rec.recordedDate);
          return (
            <Card key={rec.id} className={isMissedMatch && !prog?.completed ? 'border-burgundy/50 ring-1 ring-burgundy/20' : ''}>
              <div className="h-32 bg-navy text-white relative p-4 flex flex-col justify-between overflow-hidden rounded-t-lg">
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <Badge tone="danger" className="bg-red-700 border-red-500 text-white text-[9px]">SAMPLE CONTENT</Badge>
                  <span className="text-[11px] font-mono text-white/80">{rec.durationMinutes} min</span>
                </div>
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-gold font-medium truncate">{s?.name} · {b?.code}</span>
                  <button
                    onClick={() => setWatching(rec)}
                    className="h-9 w-9 rounded-full bg-gold text-navy-950 flex items-center justify-center hover:scale-105 transition-transform shadow"
                    aria-label={`Play ${rec.title}`}
                  >
                    <Play className="h-4 w-4 ml-0.5" />
                  </button>
                </div>
              </div>

              <CardContent className="space-y-3 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    {isMissedMatch && <Badge tone="burgundy">Missed Class Match</Badge>}
                    {prog?.completed && <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> Recovered</Badge>}
                  </div>
                  <h3 className="font-semibold text-sm text-foreground leading-snug">{rec.title}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{rec.chapterTitle} · {t?.fullName}</p>
                </div>

                <p className="text-[11px] text-muted-foreground line-clamp-2">{rec.description}</p>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Watch Progress</span>
                    <span className="tabular-nums font-medium">{prog?.watchPercent || 0}%</span>
                  </div>
                  <ProgressBar value={prog?.watchPercent || 0} tone={prog?.completed ? 'success' : 'gold'} />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button size="sm" onClick={() => setWatching(rec)}>
                    <PlayCircle className="h-3.5 w-3.5" /> {prog && prog.watchPercent > 0 ? 'Resume' : 'Watch'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setAnswers({}); setQuizTarget(rec); }}>
                    {prog?.quizCompleted ? `Quiz: ${prog.quizScore}%` : 'Revision Quiz'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toast.success(`Downloaded sample notes: ${rec.notesFile}`)}>
                    <FileDown className="h-3.5 w-3.5" /> Notes
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Interactive Sample Lecture Player Modal */}
      {watching && (() => {
        const prog = state.recoveryProgress.find((p) => p.studentId === studentId && p.recordingId === watching.id);
        const pct = prog?.watchPercent || 0;
        return (
          <Modal
            open
            onClose={() => setWatching(null)}
            title={watching.title}
            subtitle={`Sample Demo Lecture · ${watching.durationMinutes} mins · Recorded ${formatDateShort(watching.recordedDate)}`}
            maxWidth="max-w-2xl"
            footer={
              <>
                <Button variant="outline" onClick={() => { setWatching(null); setAnswers({}); setQuizTarget(watching); }}>
                  Take Revision Quiz
                </Button>
                <Button onClick={() => { updateRecoveryWatch(studentId, watching.id, 100); toast.success('Marked 100% watched!'); }}>
                  Mark Lecture Completed
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <div className="rounded-lg bg-navy text-white aspect-video flex flex-col items-center justify-center p-6 text-center space-y-3 border-b-4 border-gold">
                <PlayCircle className="h-14 w-14 text-gold" />
                <div className="font-display text-xl font-semibold">{watching.chapterTitle}</div>
                <p className="text-xs text-white/75 max-w-md">
                  Sample recorded player placeholder. In production, this embeds adaptive HLS streaming (Mux / Vimeo / Cloudflare Stream) with automatic resume checkpoints.
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">Scrub / Simulate Watch Progress</span>
                  <span className="tabular-nums font-semibold">{pct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={pct}
                  onChange={(e) => updateRecoveryWatch(studentId, watching.id, Number(e.target.value))}
                  className="w-full accent-navy dark:accent-gold"
                />
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Revision Quiz Modal */}
      {quizTarget && (
        <Modal
          open
          onClose={() => setQuizTarget(null)}
          title={`Revision Quiz — ${quizTarget.title}`}
          subtitle="Submitting updates Missed-Class Recovery status in your Parent Portal immediately"
          footer={
            <>
              <Button variant="outline" onClick={() => setQuizTarget(null)}>Cancel</Button>
              <Button onClick={submitQuiz}>Submit Quiz</Button>
            </>
          }
        >
          <div className="space-y-5">
            {quizTarget.quiz.map((q, qi) => (
              <div key={q.id} className="space-y-2 text-xs">
                <div className="font-semibold text-sm">{qi + 1}. {q.question}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => (
                    <label
                      key={opt}
                      className={`flex items-center gap-2.5 p-2.5 rounded-md border cursor-pointer transition-colors ${
                        answers[q.id] === oi ? 'border-navy bg-navy-50/70 dark:border-gold dark:bg-gold/10' : 'border-border hover:bg-surface-muted/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === oi}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Upload Recording Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Link Sample Recorded Lecture"
        subtitle="Automatically notifies affected students under Catch Up Learning"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!title.trim()) return;
              addRecordedClass({
                title: title.trim(), chapterTitle, batchId, subjectId,
                teacherId: state.session?.userId || 't-1',
                durationMinutes: Number(durationMinutes) || 40,
                recordedDate: TODAY_ISO,
                description,
                notesFile: `${title.replace(/\s+/g, '_')}_Notes.pdf`,
                quiz: [
                  {
                    id: 'nq1',
                    question: 'Quick comprehension check: Did you review the solved examples attached in the lecture notes?',
                    options: ['Yes, completed all examples', 'Partially reviewed', 'Will finish today'],
                    correctIndex: 0,
                  },
                ],
              });
              setTitle('');
              setAddOpen(false);
            }}>Publish Recording</Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Label>Lecture Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Realisation Account Journal Entries" /></div>
          <div className="sm:col-span-2"><Label>Chapter</Label><Input value={chapterTitle} onChange={(e) => setChapterTitle(e.target.value)} /></div>
          <div>
            <Label>Batch</Label>
            <Select value={batchId} onChange={(e) => setBatchId(e.target.value)}>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Subject</Label>
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {state.subjects.map((s) => <option key={s.id} value={s.id}>{s.name} (Cl {s.classLevel})</option>)}
            </Select>
          </div>
          <div><Label>Duration (minutes)</Label><Input type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} /></div>
          <div className="sm:col-span-2"><Label>Description</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
