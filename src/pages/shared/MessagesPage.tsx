import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Send, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, formatRelativeTime } from '@/lib/utils';

export const MessagesPage: React.FC = () => {
  const { state, sendMessage, reviewLeaveRequest } = useApp();
  const role = state.session?.role === 'teacher' ? 'teacher' : 'parent';
  const [text, setText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage({
      parentId: 'par-gupta',
      studentId: 'stu-12com-18',
      teacherId: 't-1',
      senderRole: role,
      senderName: state.session?.name || (role === 'teacher' ? 'Ashish Rathi' : 'Sunita Gupta'),
      body: text.trim(),
    });
    setText('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Parent–Teacher Connect"
        title="Messages & Leave Approvals"
        description="Direct, structured communication between parents and faculty without personal phone number clutter."
      />

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 flex flex-col h-[500px]">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-navy dark:text-gold" />
              <CardTitle>Thread: Sunita Gupta (Aarav) ↔ Ashish Rathi</CardTitle>
            </div>
            <Badge tone="navy">Class 12-COM</Badge>
          </CardHeader>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {state.messages.map((m) => {
              const mine = m.senderRole === role;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-lg px-3.5 py-2.5 text-xs space-y-1 ${mine ? 'bg-navy text-white dark:bg-gold dark:text-navy-950' : 'bg-surface-muted border border-border text-foreground'}`}>
                    <div className={`text-[10px] font-semibold ${mine ? 'opacity-80' : 'text-muted-foreground'}`}>
                      {m.senderName} · {formatRelativeTime(m.createdAt)}
                    </div>
                    <p className="leading-relaxed">{m.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <form onSubmit={handleSend} className="p-3 border-t border-border flex gap-2">
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a polite message..." />
            <Button type="submit"><Send className="h-3.5 w-3.5" /> Send</Button>
          </form>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader><CardTitle>Student Leave Requests</CardTitle><Badge tone="gold">{state.leaveRequests.length}</Badge></CardHeader>
          <CardContent className="space-y-3 text-xs">
            {state.leaveRequests.map((l) => {
              const stu = state.students.find((s) => s.id === l.studentId);
              return (
                <div key={l.id} className="p-3.5 rounded-md border border-border space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{stu?.fullName}</span>
                    <Badge tone={l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : 'warning'}>{l.status}</Badge>
                  </div>
                  <div className="text-muted-foreground">{formatDateShort(l.fromDate)} – {formatDateShort(l.toDate)}</div>
                  <p className="text-foreground/90">{l.reason}</p>
                  {role === 'teacher' && l.status === 'pending' && (
                    <div className="flex gap-2 pt-1">
                      <Button variant="success" size="sm" onClick={() => reviewLeaveRequest(l.id, true)}>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => reviewLeaveRequest(l.id, false)}>
                        <XCircle className="h-3.5 w-3.5 text-red-600" /> Decline
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
