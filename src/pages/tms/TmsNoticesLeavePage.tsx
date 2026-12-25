import React, { useState } from 'react';
import { Bell, CheckCircle2, Lock, Plus, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Select, Textarea } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_TODAY } from '@/data/tmsSeed';

export const TmsNoticesLeavePage: React.FC = () => {
  const { state, addNotice, submitParentLeave, reviewLeave } = useTms();
  const role = state.activeRole;
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const [noticeOpen, setNoticeOpen] = useState(false);
  const [nTitle, setNTitle] = useState('');
  const [nBody, setNBody] = useState('');
  const [nAud, setNAud] = useState<'all' | 'batch-12-com' | 'batch-12-sci' | 'batch-11-com' | 'batch-11-sci'>('all');

  const [lFrom, setLFrom] = useState(TMS_TODAY);
  const [lTo, setLTo] = useState(TMS_TODAY);
  const [lReason, setLReason] = useState('');

  const visibleLeaves = role === 'admin' || role === 'teacher'
    ? state.leaves
    : state.leaves.filter((l) => l.studentId === student.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Communication · Parent-Controlled Leave"
        title="Notices & Leave Applications"
        description="Official notices from Admin/Teacher. Leave applications can strictly be submitted ONLY from the Parent portal."
        actions={
          (role === 'admin' || role === 'teacher') && (
            <Button size="sm" onClick={() => setNoticeOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Post Notice
            </Button>
          )
        }
      />

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Notices */}
        <div className="lg:col-span-6 space-y-3">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Bell className="h-4 w-4 text-burgundy" /> Admin &amp; Teacher Notices
          </h3>
          {state.notices.map((n) => (
            <Card key={n.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-sm">{n.title}</span>
                <div className="flex gap-1">
                  <Badge tone={n.authorRole === 'admin' ? 'navy' : 'gold'}>{n.authorRole}</Badge>
                  <Badge tone="neutral">{n.audience}</Badge>
                </div>
              </div>
              <p className="text-muted-foreground leading-relaxed">{n.body}</p>
              <div className="text-[11px] text-muted-foreground pt-1">{n.authorName} · {n.createdAt}</div>
            </Card>
          ))}
        </div>

        {/* Leave Section — STRICTLY PARENT ONLY */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-sm font-bold text-foreground">Leave Applications</h3>

          {role === 'student' && (
            <Card className="p-5 border-amber-200 bg-amber-50/70 dark:bg-amber-950/30 text-xs flex items-start gap-3">
              <Lock className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-950 dark:text-amber-200 text-sm">Leave Request Locked for Students</div>
                <p className="text-amber-900/90 dark:text-amber-200/90 mt-1">
                  To prevent unauthorised absences, leave requests can <strong>only be submitted by your Parent / Guardian</strong> from the Parent login.
                </p>
              </div>
            </Card>
          )}

          {role === 'parent' && (
            <Card>
              <CardHeader><CardTitle>Apply Leave for {student.fullName}</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>From Date</Label><Input type="date" value={lFrom} onChange={(e) => setLFrom(e.target.value)} /></div>
                  <div><Label>To Date</Label><Input type="date" value={lTo} onChange={(e) => setLTo(e.target.value)} /></div>
                </div>
                <div><Label>Reason *</Label><Textarea value={lReason} onChange={(e) => setLReason(e.target.value)} placeholder="e.g. Medical appointment or family function..." /></div>
                <Button className="w-full" onClick={() => {
                  if (!lReason.trim()) return;
                  submitParentLeave({ studentId: student.id, fromDate: lFrom, toDate: lTo, reason: lReason.trim() });
                  setLReason('');
                }}>
                  Submit Leave (Parent Verified)
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="divide-y divide-border">
            {visibleLeaves.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">No leave applications.</div>
            ) : (
              visibleLeaves.map((l) => {
                const stu = state.students.find((s) => s.id === l.studentId);
                return (
                  <div key={l.id} className="p-4 text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-sm">{stu?.fullName}</span>
                        <span className="text-muted-foreground ml-1.5">by {l.parentName} (Parent)</span>
                      </div>
                      <Badge tone={l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : 'warning'}>{l.status}</Badge>
                    </div>
                    <div className="text-muted-foreground">{l.fromDate} → {l.toDate} · {l.reason}</div>
                    {(role === 'admin' || role === 'teacher') && l.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="success" onClick={() => reviewLeave(l.id, true)}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => reviewLeave(l.id, false)}>
                          <XCircle className="h-3.5 w-3.5 text-oxide" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={noticeOpen}
        onClose={() => setNoticeOpen(false)}
        title="Post Notice"
        footer={
          <>
            <Button variant="outline" onClick={() => setNoticeOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!nTitle.trim() || !nBody.trim()) return;
              addNotice({ title: nTitle.trim(), body: nBody.trim(), audience: nAud });
              setNTitle(''); setNBody(''); setNoticeOpen(false);
            }}>Publish</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div><Label>Title *</Label><Input value={nTitle} onChange={(e) => setNTitle(e.target.value)} /></div>
          <div>
            <Label>Audience</Label>
            <Select value={nAud} onChange={(e) => setNAud(e.target.value as typeof nAud)}>
              <option value="all">All Batches (11–12)</option>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div><Label>Message *</Label><Textarea value={nBody} onChange={(e) => setNBody(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
