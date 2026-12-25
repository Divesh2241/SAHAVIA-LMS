import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Plus, Save } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { ExamType } from '@/types/domain';
import { computeGrade, formatDateShort, TODAY_ISO } from '@/lib/utils';

export const TeacherExamsPage: React.FC = () => {
  const { state, createExam, saveExamMarks, publishExamResults } = useApp();
  const [selectedExamId, setSelectedExamId] = useState(
    state.exams.find((e) => !e.isPublished)?.id || state.exams[0]?.id || ''
  );
  const [entries, setEntries] = useState<Record<string, { marks: number; remark: string }>>({});
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [examType, setExamType] = useState<ExamType>('Unit Test');
  const [batchId, setBatchId] = useState('batch-12-com');
  const [subjectId, setSubjectId] = useState('sub-12-acc');
  const [examDate, setExamDate] = useState(TODAY_ISO);
  const [maxMarks, setMaxMarks] = useState(50);

  const exam = state.exams.find((e) => e.id === selectedExamId) || state.exams[0];
  const students = useMemo(
    () => (exam ? state.students.filter((s) => s.batchId === exam.batchId).sort((a, b) => a.rollNo - b.rollNo) : []),
    [exam, state.students]
  );

  useEffect(() => {
    if (!exam) return;
    const map: Record<string, { marks: number; remark: string }> = {};
    students.forEach((stu) => {
      const existing = state.examMarks.find((m) => m.examId === exam.id && m.studentId === stu.id);
      map[stu.id] = {
        marks: existing?.marksObtained ?? (stu.id === 'stu-12com-18' ? Math.round(exam.maxMarks * 0.9) : Math.round(exam.maxMarks * 0.72)),
        remark: existing?.teacherRemark || '',
      };
    });
    setEntries(map);
  }, [exam?.id, students, state.examMarks]);

  const stats = useMemo(() => {
    const vals = students.map((s) => entries[s.id]?.marks ?? 0);
    if (!vals.length || !exam) return { avg: 0, high: 0, low: 0, passCount: 0 };
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    const high = Math.max(...vals);
    const low = Math.min(...vals);
    const passCount = vals.filter((v) => v >= exam.passingMarks).length;
    return { avg, high, low, passCount };
  }, [students, entries, exam]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = createExam({
      title: title.trim(),
      examType,
      batchId,
      subjectId,
      teacherId: state.session?.userId || 't-1',
      examDate,
      maxMarks: Number(maxMarks) || 50,
      passingMarks: Math.round((Number(maxMarks) || 50) * 0.33),
      isPublished: false,
    });
    setSelectedExamId(id);
    setTitle('');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Teaching · Assessment Engine (Scenario 4)"
        title="Examinations & Marks Entry"
        description="Create exams, enter marks with automatic percentage/grade/ranking calculations, and publish directly to report cards."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Create Examination
          </Button>
        }
      />

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 divide-y divide-border max-h-[660px] overflow-y-auto">
          {state.exams.map((ex) => {
            const b = state.batches.find((x) => x.id === ex.batchId);
            const active = ex.id === exam?.id;
            return (
              <button
                key={ex.id}
                onClick={() => setSelectedExamId(ex.id)}
                className={`w-full text-left p-4 transition-colors ${active ? 'bg-navy-50/70 dark:bg-gold/10 border-l-2 border-l-navy dark:border-l-gold' : 'hover:bg-surface-muted/40'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold text-foreground">{ex.title}</div>
                  <Badge tone={ex.isPublished ? 'success' : 'warning'}>{ex.isPublished ? 'Live' : 'Draft'}</Badge>
                </div>
                <div className="text-[11px] text-muted-foreground mt-1">{b?.code} · {ex.examType} · {formatDateShort(ex.examDate)}</div>
              </button>
            );
          })}
        </Card>

        <div className="lg:col-span-8 space-y-4">
          {exam && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-lg border border-border bg-surface p-3"><div className="text-[10px] uppercase text-muted-foreground">Class Avg</div><div className="text-xl font-semibold tabular-nums">{stats.avg}/{exam.maxMarks}</div></div>
                <div className="rounded-lg border border-border bg-surface p-3"><div className="text-[10px] uppercase text-muted-foreground">Highest</div><div className="text-xl font-semibold text-emerald-700 tabular-nums">{stats.high}</div></div>
                <div className="rounded-lg border border-border bg-surface p-3"><div className="text-[10px] uppercase text-muted-foreground">Lowest</div><div className="text-xl font-semibold text-red-700 tabular-nums">{stats.low}</div></div>
                <div className="rounded-lg border border-border bg-surface p-3"><div className="text-[10px] uppercase text-muted-foreground">Passed</div><div className="text-xl font-semibold tabular-nums">{stats.passCount}/{students.length}</div></div>
              </div>

              <Card className="overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-surface-muted/40 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold">{exam.title} — Max {exam.maxMarks} marks</div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => saveExamMarks(exam.id, entries)}>
                      <Save className="h-3.5 w-3.5" /> Save Marks
                    </Button>
                    <Button size="sm" onClick={() => { saveExamMarks(exam.id, entries); publishExamResults(exam.id); }}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> {exam.isPublished ? 'Re-Publish Updates' : 'Publish Results'}
                    </Button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-surface-muted/60 border-b border-border text-left text-[11px] font-semibold uppercase text-muted-foreground">
                        <th className="py-2.5 px-3">Roll</th>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3 w-28">Marks</th>
                        <th className="py-2.5 px-3 text-right">%</th>
                        <th className="py-2.5 px-3 text-center">Grade</th>
                        <th className="py-2.5 px-3">Remark</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {students.map((stu) => {
                        const row = entries[stu.id] || { marks: 0, remark: '' };
                        const pct = exam.maxMarks ? Math.round((row.marks / exam.maxMarks) * 100) : 0;
                        const g = computeGrade(pct);
                        return (
                          <tr key={stu.id} className={stu.id === 'stu-12com-18' ? 'bg-gold-50/40 dark:bg-gold/5' : ''}>
                            <td className="py-2 px-3 font-mono">{stu.rollNo}</td>
                            <td className="py-2 px-3 font-medium">{stu.fullName}</td>
                            <td className="py-2 px-3">
                              <Input
                                type="number"
                                min={0}
                                max={exam.maxMarks}
                                className="h-8 text-xs tabular-nums"
                                value={row.marks}
                                onChange={(e) => {
                                  const v = Math.max(0, Math.min(exam.maxMarks, Number(e.target.value) || 0));
                                  setEntries((prev) => ({ ...prev, [stu.id]: { ...row, marks: v } }));
                                }}
                              />
                            </td>
                            <td className="py-2 px-3 text-right font-semibold tabular-nums">{pct}%</td>
                            <td className="py-2 px-3 text-center">
                              <Badge tone={g.passed ? 'success' : 'danger'}>{g.grade}</Badge>
                            </td>
                            <td className="py-2 px-3">
                              <Input
                                className="h-8 text-xs"
                                placeholder="Optional remark"
                                value={row.remark}
                                onChange={(e) => setEntries((prev) => ({ ...prev, [stu.id]: { ...row, remark: e.target.value } }))}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Schedule New Examination"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Exam</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Label>Exam Title *</Label><Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Pre-Board Mock 1 — Accountancy" /></div>
          <div>
            <Label>Exam Type</Label>
            <Select value={examType} onChange={(e) => setExamType(e.target.value as ExamType)}>
              {['Unit Test', 'Weekly Test', 'Monthly Assessment', 'Half-Yearly', 'Annual Exam', 'Practical', 'Mock Test'].map((t) => <option key={t}>{t}</option>)}
            </Select>
          </div>
          <div><Label>Date</Label><Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} /></div>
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
          <div><Label>Max Marks</Label><Input type="number" min={10} max={200} value={maxMarks} onChange={(e) => setMaxMarks(Number(e.target.value))} /></div>
        </form>
      </Modal>
    </div>
  );
};
