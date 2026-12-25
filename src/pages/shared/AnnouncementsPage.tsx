import React, { useState } from 'react';
import { Megaphone, Plus } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, Input, Label, Modal, Select, Textarea } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatRelativeTime } from '@/lib/utils';

export const AnnouncementsPage: React.FC = () => {
  const { state, createAnnouncement } = useApp();
  const role = state.session?.role || 'student';
  const canPost = role === 'admin' || role === 'teacher';
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [batchId, setBatchId] = useState('batch-12-com');

  const visible = state.announcements.filter((a) => {
    if (role === 'admin') return true;
    if (a.audience === 'all') return true;
    if (a.audience === `${role}s`) return true;
    if (a.audience === 'batch') return true;
    return false;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Campus Bulletin"
        title="Announcements"
        description="Official notices, PTM invitations, exam updates, and batch alerts."
        actions={
          canPost && (
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Post Notice
            </Button>
          )
        }
      />

      <div className="space-y-3">
        {visible.map((a) => (
          <Card key={a.id} className="p-5 space-y-2">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-burgundy" />
                <h3 className="font-semibold text-sm text-foreground">{a.title}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge tone={a.priority === 'urgent' ? 'danger' : a.priority === 'important' ? 'gold' : 'neutral'}>{a.priority}</Badge>
                <Badge tone="navy">{a.audience}</Badge>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{a.body}</p>
            <div className="text-[11px] text-muted-foreground pt-1 flex justify-between">
              <span>Posted by <strong>{a.authorName}</strong></span>
              <span>{formatRelativeTime(a.createdAt)}</span>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Post Batch Announcement"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!title.trim() || !body.trim()) return;
              createAnnouncement({
                title: title.trim(), body: body.trim(), audience: 'batch', targetBatchId: batchId,
                priority: 'important', authorName: state.session?.name || 'Faculty', authorRole: role,
              });
              setTitle('');
              setBody('');
              setOpen(false);
            }}>Publish</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div><Label>Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div>
            <Label>Target Batch</Label>
            <Select value={batchId} onChange={(e) => setBatchId(e.target.value)}>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div><Label>Message *</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
