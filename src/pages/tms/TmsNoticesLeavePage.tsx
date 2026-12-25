import React, { useState } from 'react';
import { Bell, CheckCircle2, Lock, Plus, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Select, Textarea } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { getVisibleNoticesForRole, TMS_TODAY, TmsNotice } from '@/data/tmsSeed';

export const TmsNoticesLeavePage: React.FC = () => {
  const { state, addNotice, submitParentLeave, reviewLeave } = useTms();
  const role = state.activeRole;
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const [noticeOpen, setNoticeOpen] = useState(false);
  const [nTitle, setNTitle] = useState('');
  const [nBody, setNBody] = useState('');
  const [nAud, setNAud] = useState<TmsNotice['audience']>('all');

  const [lFrom, setLFrom] = useState(TMS_TODAY);
  const [lTo, setLTo] = useState(TMS_TODAY);
  const [lReason, setLReason] = useState('');

  const visibleNotices = getVisibleNoticesForRole(state.notices, role, student.batchId);
  const visibleLeaves = role === 'admin' || role === 'teacher'
    ? state.leaves
    : state.leaves.filter((l) => l.studentId === student.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communication · Parent-Verified Leave"
        title="Notices & Leave"
        description="Official updates from Admin and Teacher. Leave requests can only be submitted by Parents."
        actions={
          (role === 'admin' || role === 'teacher') && (
            <Button onClick={() => setNoticeOpen(true)}>
              <Plus className="h-4 w-4" /> Post Notice
            </Button>
          )
        }
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-2">
            <Bell className="h-3.5 w-3.5 text-copper" /> Academy Notices
          </h3>
          {visibleNotices.map((n) => (
            <Card key={n.id} className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-display font-semibold text-[15px] text-foreground">{n.title}</span>
                <div className="flex gap-1.5 shrink-0">
                  <Badge tone={n.authorRole === 'admin' ? 'navy' : 'gold'}>{n.authorRole}</Badge>
                  <Badge tone="neutral">{n.audience}</Badge>
                </div>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">{n.body}</p>
              <div className="text-[11.5px] text-muted-foreground pt-1">{n.authorName} · {n.createdAt}</div>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-6 space-y-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Leave Applications</h3>

          {role === 'student' && (
            <Card className="p-5 border-copper-200 bg-copper-50/70 dark:bg-copper/10 flex items-start gap-3">
              <Lock className="h-5 w-5 text-copper-700 dark:text-copper-300 shrink-0 mt-0.5" />
              <div>
                <div className="font-display font-semibold text-[14.5px] text-foreground">Parent-Only Feature</div>
                <p className="text-[13px] text-muted-foreground mt-1 leading-relaxed">
                  To prevent unauthorised absences, leave requests can <strong>only be submitted by your Parent / Guardian</strong> from the Parent portal.
                </p>
              </div>
            </Card>
          )}

          {role === 'parent' && (
            <Card>
              <CardHeader><CardTitle>Apply Leave for {student.fullName}</CardTitle></CardHeader>
              <CardContent className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>From Date</Label><Input type="date" value={lFrom} onChange={(e) => setLFrom(e.target.value)} /></div>
                  <div><Label>To Date</Label><Input type="date" value={lTo} onChange={(e) => setLTo(e.target.value)} /></div>
                </div>
                <div><Label>Reason *</Label><Textarea value={lReason} onChange={(e) => setLReason(e.target.value)} placeholder="Medical appointment or family function..." /></div>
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
              <div className="p-8 text-center text-[13px] text-muted-foreground">No leave applications.</div>
            ) : (
              visibleLeaves.map((l) => {
                const stu = state.students.find((s) => s.id === l.studentId);
                return (
                  <div key={l.id} className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[14px] text-foreground">{stu?.fullName}</span>
                        <span className="text-[12px] text-muted-foreground ml-2">by {l.parentName} (Parent)</span>
                      </div>
                      <Badge tone={l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : 'warning'}>{l.status}</Badge>
                    </div>
                    <div className="text-[13px] text-muted-foreground">{l.fromDate} → {l.toDate} · {l.reason}</div>
                    {(role === 'admin' || role === 'teacher') && l.status === 'pending' && (
                      <div className="flex gap-2 pt-1">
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
        <div className="space-y-3.5">
          <div><Label>Title *</Label><Input value={nTitle} onChange={(e) => setNTitle(e.target.value)} /></div>
          <div>
            <Label>Audience</Label>
            <Select value={nAud} onChange={(e) => setNAud(e.target.value as TmsNotice['audience'])}>
              <option value="all">All Batches (Students &amp; Parents)</option>
              <option value="parents">Parents Only (Fees / Billing)</option>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div><Label>Message *</Label><Textarea value={nBody} onChange={(e) => setNBody(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
