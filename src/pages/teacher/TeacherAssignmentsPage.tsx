import React, { useMemo, useState } from 'react';
import { FileText, Paperclip, Plus } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SubmissionBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, Input, Label, Modal, Select, Tabs, Textarea } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { AssignmentSubmission } from '@/types/domain';
import { formatDateShort } from '@/lib/utils';

export const TeacherAssignmentsPage: React.FC = () => {
  const { state, createAssignment, evaluateSubmission } = useApp();
  const [selectedAsgId, setSelectedAsgId] = useState(state.assignments[0]?.id || 'asg-1');
  const [subFilter, setSubFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [batchId, setBatchId] = useState('batch-12-com');
  const [subjectId, setSubjectId] = useState('sub-12-acc');
  const [targetType, setTargetType] = useState<'batch' | 'individual'>('batch');
  const [targetStudentId, setTargetStudentId] = useState('stu-12com-18');
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [maxMarks, setMaxMarks] = useState(20);
  const [attachmentName, setAttachmentName] = useState('Practice_Worksheet.pdf');

  const [evalTarget, setEvalTarget] = useState<AssignmentSubmission | null>(null);
  const [evalMarks, setEvalMarks] = useState('');
  const [evalFeedback, setEvalFeedback] = useState('');

  const selectedAsg = state.assignments.find((a) => a.id === selectedAsgId) || state.assignments[0];

  const submissions = useMemo(() => {
    if (!selectedAsg) return [];
    return state.submissions
      .filter((s) => s.assignmentId === selectedAsg.id)
      .filter((s) => subFilter === 'all' || s.status === subFilter);
  }, [state.submissions, selectedAsg, subFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createAssignment({
      title: title.trim(),
      instructions: instructions.trim() || 'Complete all questions neatly with working notes.',
      batchId,
      subjectId,
      teacherId: state.session?.userId || 't-1',
      targetType,
      targetStudentIds: targetType === 'individual' ? [targetStudentId] : [],
      dueDate,
      maxMarks: Number(maxMarks) || 20,
      attachmentName: attachmentName.trim() || undefined,
      attachmentType: 'PDF',
    });
    setTitle('');
    setInstructions('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Teaching · Homework Engine (Scenario 2)"
        title="Assignments & Evaluation"
        description="Assign homework to a whole batch or an individual student, attach PDFs, review submissions, grade marks, and notify parents."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Create Assignment
          </Button>
        }
      />

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Assignment List */}
        <Card className="lg:col-span-4 divide-y divide-border max-h-[680px] overflow-y-auto">
          {state.assignments.map((a) => {
            const sub = state.subjects.find((s) => s.id === a.subjectId);
            const batch = state.batches.find((b) => b.id === a.batchId);
            const aSubs = state.submissions.filter((s) => s.assignmentId === a.id);
            const doneCount = aSubs.filter((s) => s.status === 'evaluated').length;
            const active = a.id === selectedAsg?.id;
            return (
              <button
                key={a.id}
                onClick={() => setSelectedAsgId(a.id)}
                className={`w-full text-left p-4 transition-colors ${active ? 'bg-navy-50/70 dark:bg-gold/10 border-l-2 border-l-navy dark:border-l-gold' : 'hover:bg-surface-muted/40'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold text-foreground">{a.title}</div>
                  <Badge tone={a.targetType === 'individual' ? 'burgundy' : 'navy'}>{a.targetType}</Badge>
                </div>
                <div className="text-[11px] text-muted-foreground mt-1">{batch?.code} · {sub?.name} · Due {formatDateShort(a.dueDate)}</div>
                <div className="flex items-center justify-between text-[11px] mt-2 text-muted-foreground">
                  <span>{doneCount}/{aSubs.length} graded</span>
                  <span className="font-medium">{a.maxMarks} marks</span>
                </div>
              </button>
            );
          })}
        </Card>

        {/* Submissions Panel */}
        <div className="lg:col-span-8 space-y-4">
          {selectedAsg && (
            <>
              <Card className="p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-navy dark:text-foreground">{selectedAsg.title}</h2>
                    <p className="text-muted-foreground mt-1 leading-relaxed">{selectedAsg.instructions}</p>
                  </div>
                  <Badge tone="gold">Max {selectedAsg.maxMarks} marks</Badge>
                </div>
                {selectedAsg.attachmentName && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-muted border border-border text-[11px]">
                    <Paperclip className="h-3 w-3" /> {selectedAsg.attachmentName} ({selectedAsg.attachmentType || 'PDF'})
                  </div>
                )}
              </Card>

              <Tabs
                active={subFilter}
                onChange={setSubFilter}
                tabs={[
                  { key: 'all', label: 'All' },
                  { key: 'submitted', label: 'Submitted' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'evaluated', label: 'Evaluated' },
                  { key: 'late', label: 'Late' },
                  { key: 'returned', label: 'Returned' },
                ]}
              />

              <Card className="divide-y divide-border">
                {submissions.length === 0 ? (
                  <div className="py-10 text-center text-xs text-muted-foreground">No submissions match this filter.</div>
                ) : (
                  submissions.map((sub) => {
                    const stu = state.students.find((s) => s.id === sub.studentId);
                    return (
                      <div key={sub.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{stu?.fullName}</span>
                            <SubmissionBadge status={sub.status} />
                            {typeof sub.marksObtained === 'number' && (
                              <Badge tone="navy">{sub.marksObtained} / {selectedAsg.maxMarks}</Badge>
                            )}
                          </div>
                          {sub.answerText && <p className="text-muted-foreground truncate max-w-lg">{sub.answerText}</p>}
                          {sub.fileName && <div className="text-[11px] text-navy dark:text-gold flex items-center gap-1"><FileText className="h-3 w-3" /> {sub.fileName}</div>}
                          {sub.feedback && <p className="text-[11px] text-emerald-800 dark:text-emerald-300">Feedback: {sub.feedback}</p>}
                        </div>
                        <Button
                          size="sm"
                          variant={sub.status === 'evaluated' ? 'outline' : 'primary'}
                          onClick={() => {
                            setEvalTarget(sub);
                            setEvalMarks(String(sub.marksObtained ?? selectedAsg.maxMarks - 2));
                            setEvalFeedback(sub.feedback || 'Good effort. Clear presentation and neat steps.');
                          }}
                        >
                          {sub.status === 'evaluated' ? 'Edit Grade' : 'Evaluate'}
                        </Button>
                      </div>
                    );
                  })
                )}
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Create Assignment Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Homework Assignment"
        subtitle="Assign to entire batch or targeted individual student"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Publish Assignment</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div><Label>Title *</Label><Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Company Shares Practice Sheet" /></div>
          <div className="grid sm:grid-cols-2 gap-3">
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
            <div>
              <Label>Assign To</Label>
              <Select value={targetType} onChange={(e) => setTargetType(e.target.value as 'batch' | 'individual')}>
                <option value="batch">Entire Batch</option>
                <option value="individual">One Student</option>
              </Select>
            </div>
            {targetType === 'individual' ? (
              <div>
                <Label>Select Student</Label>
                <Select value={targetStudentId} onChange={(e) => setTargetStudentId(e.target.value)}>
                  {state.students.filter((s) => s.batchId === batchId).map((s) => (
                    <option key={s.id} value={s.id}>{s.fullName} (Roll {s.rollNo})</option>
                  ))}
                </Select>
              </div>
            ) : (
              <div><Label>Due Date</Label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
            )}
            <div><Label>Max Marks</Label><Input type="number" value={maxMarks} onChange={(e) => setMaxMarks(Number(e.target.value))} /></div>
            <div><Label>Sample Attachment (PDF)</Label><Input value={attachmentName} onChange={(e) => setAttachmentName(e.target.value)} /></div>
          </div>
          <div><Label>Detailed Instructions</Label><Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Explain exercises, rubric, and submission format..." /></div>
        </form>
      </Modal>

      {/* Evaluate Submission Modal */}
      {evalTarget && selectedAsg && (
        <Modal
          open
          onClose={() => setEvalTarget(null)}
          title="Evaluate Submission"
          subtitle={`Max ${selectedAsg.maxMarks} marks · Updates Student & Parent Portals immediately`}
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => {
                  evaluateSubmission(evalTarget.id, { marksObtained: Number(evalMarks) || 0, feedback: evalFeedback, status: 'returned' });
                  setEvalTarget(null);
                }}
              >
                Return for Correction
              </Button>
              <Button
                variant="success"
                onClick={() => {
                  evaluateSubmission(evalTarget.id, { marksObtained: Math.min(selectedAsg.maxMarks, Number(evalMarks) || 0), feedback: evalFeedback, status: 'evaluated' });
                  setEvalTarget(null);
                }}
              >
                Save Grade & Notify
              </Button>
            </>
          }
        >
          <div className="space-y-3.5">
            <div><Label>Marks Obtained (out of {selectedAsg.maxMarks})</Label><Input type="number" min={0} max={selectedAsg.maxMarks} value={evalMarks} onChange={(e) => setEvalMarks(e.target.value)} /></div>
            <div><Label>Teacher Feedback</Label><Textarea value={evalFeedback} onChange={(e) => setEvalFeedback(e.target.value)} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
};
