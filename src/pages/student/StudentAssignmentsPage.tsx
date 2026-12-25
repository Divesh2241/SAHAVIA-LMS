import React, { useMemo, useState } from 'react';
import { FileUp, Paperclip } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SubmissionBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, Input, Label, Modal, Tabs, Textarea } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, TODAY_ISO } from '@/lib/utils';

export const StudentAssignmentsPage: React.FC = () => {
  const { state, submitAssignment } = useApp();
  const stuId = state.session?.userId || 'stu-12com-18';
  const [filter, setFilter] = useState('all');
  const [targetAsgId, setTargetAsgId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [fileName, setFileName] = useState('');

  const items = useMemo(() => {
    return state.submissions
      .filter((s) => s.studentId === stuId)
      .map((sub) => {
        const asg = state.assignments.find((a) => a.id === sub.assignmentId);
        return asg ? { sub, asg } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter(({ sub, asg }) => {
        if (filter === 'all') return true;
        if (filter === 'overdue') return sub.status === 'pending' && asg.dueDate < TODAY_ISO;
        return sub.status === filter;
      });
  }, [state.submissions, state.assignments, stuId, filter]);

  const activeAsg = state.assignments.find((a) => a.id === targetAsgId);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Homework & Submissions"
        title="My Assignments"
        description="Submit written answers or document attachments, track deadlines, and read faculty feedback."
      />

      <Tabs
        active={filter}
        onChange={setFilter}
        tabs={[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'submitted', label: 'Submitted' },
          { key: 'evaluated', label: 'Evaluated' },
          { key: 'overdue', label: 'Overdue' },
        ]}
      />

      <div className="space-y-3">
        {items.map(({ sub, asg }) => {
          const subject = state.subjects.find((s) => s.id === asg.subjectId);
          return (
            <Card key={sub.id} className="p-4 space-y-2.5 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold">{asg.title}</h3>
                    <Badge tone="navy">{subject?.name}</Badge>
                    <SubmissionBadge status={sub.status} />
                  </div>
                  <p className="text-muted-foreground mt-1 leading-relaxed">{asg.instructions}</p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <div className="text-[11px] font-medium">Due {formatDateShort(asg.dueDate)}</div>
                  <div className="text-[11px] text-muted-foreground">Max {asg.maxMarks} marks</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-2">
                  {asg.attachmentName && (
                    <Badge tone="neutral"><Paperclip className="h-3 w-3" /> {asg.attachmentName}</Badge>
                  )}
                  {typeof sub.marksObtained === 'number' && (
                    <Badge tone="success">Score: {sub.marksObtained} / {asg.maxMarks}</Badge>
                  )}
                  {sub.feedback && <span className="text-emerald-800 dark:text-emerald-300">Remark: “{sub.feedback}”</span>}
                </div>
                {(sub.status === 'pending' || sub.status === 'returned') && (
                  <Button size="sm" onClick={() => { setTargetAsgId(asg.id); setAnswerText(sub.answerText || ''); setFileName(''); }}>
                    <FileUp className="h-3.5 w-3.5" /> Submit Work
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(activeAsg)}
        onClose={() => setTargetAsgId(null)}
        title={`Submit: ${activeAsg?.title || ''}`}
        subtitle="Attach your solution file (simulated local filename) and written summary"
        footer={
          <>
            <Button variant="outline" onClick={() => setTargetAsgId(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!activeAsg) return;
              submitAssignment(activeAsg.id, stuId, { answerText: answerText.trim() || 'Completed worksheet attached.', fileName: fileName.trim() || 'My_Homework_Solution.pdf' });
              setTargetAsgId(null);
            }}>Submit Assignment</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div><Label>Written Answer / Summary</Label><Textarea value={answerText} onChange={(e) => setAnswerText(e.target.value)} placeholder="Type notes or solution summary..." /></div>
          <div>
            <Label>Upload PDF / Image (Demo File Picker)</Label>
            <Input type="file" onChange={(e) => setFileName(e.target.files?.[0]?.name || 'Solution_Scan.pdf')} />
            {fileName && <p className="text-[11px] text-emerald-700 mt-1">Selected: {fileName}</p>}
          </div>
        </div>
      </Modal>
    </div>
  );
};
