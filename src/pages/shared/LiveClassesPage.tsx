import React, { useState } from 'react';
import { ExternalLink, Plus, Radio, Video } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, Input, Label, Modal, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, formatTime12, TODAY_ISO } from '@/lib/utils';
import { toast } from 'sonner';

export const LiveClassesPage: React.FC = () => {
  const { state, addLiveClass, updateLiveClassStatus } = useApp();
  const role = state.session?.role || 'student';
  const [open, setOpen] = useState(false);
  const [joiningTitle, setJoiningTitle] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [batchId, setBatchId] = useState('batch-12-com');
  const [subjectId, setSubjectId] = useState('sub-12-acc');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:00');
  const [provider, setProvider] = useState<'Google Meet' | 'Zoom'>('Google Meet');

  const visible = role === 'student'
    ? state.liveClasses.filter((l) => {
        const stu = state.students.find((s) => s.id === state.session?.userId);
        return !stu || l.batchId === stu.batchId;
      })
    : state.liveClasses;

  const canManage = role === 'admin' || role === 'teacher';

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Live Learning · Integration-Ready Preview"
        title="Live Classes"
        description="Join scheduled online sessions directly from the campus portal — zero link hunting. Google Meet & Zoom adapters pre-configured."
        actions={
          canManage && (
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Schedule Live Class
            </Button>
          )
        }
      />

      <div className="rounded-md border border-sky-200 bg-sky-50/80 dark:bg-sky-950/30 px-4 py-2.5 text-xs text-sky-900 dark:text-sky-200 flex items-center gap-2">
        <Video className="h-4 w-4 shrink-0" />
        <span><strong>DEMO PREVIEW FLOW:</strong> Meeting links are simulated for presentation. Connect Google Meet or Zoom OAuth keys in production.</span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {visible.map((lc) => {
          const b = state.batches.find((x) => x.id === lc.batchId);
          const s = state.subjects.find((x) => x.id === lc.subjectId);
          const t = state.teachers.find((x) => x.id === lc.teacherId);
          return (
            <Card key={lc.id} className={lc.status === 'live' ? 'border-red-300 dark:border-red-800' : ''}>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone={lc.status === 'live' ? 'danger' : lc.status === 'ended' ? 'neutral' : 'info'}>
                        {lc.status === 'live' && <Radio className="h-2.5 w-2.5 animate-pulse" />}
                        {lc.status.toUpperCase()}
                      </Badge>
                      <Badge tone="navy">{b?.code}</Badge>
                      <Badge tone="gold">{lc.provider}</Badge>
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mt-2">{lc.title}</h3>
                    <p className="text-muted-foreground mt-0.5">{s?.name} · {t?.fullName} · {lc.chapterHint}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div className="font-mono text-muted-foreground">
                    {formatDateShort(lc.scheduledDate)} · {formatTime12(lc.startTime)} – {formatTime12(lc.endTime)}
                  </div>
                  <div className="flex gap-1.5">
                    {canManage && lc.status !== 'live' && (
                      <Button variant="outline" size="sm" onClick={() => updateLiveClassStatus(lc.id, 'live')}>Go Live</Button>
                    )}
                    {canManage && lc.status === 'live' && (
                      <Button variant="outline" size="sm" onClick={() => updateLiveClassStatus(lc.id, 'ended')}>End</Button>
                    )}
                    <Button size="sm" variant={lc.status === 'live' ? 'danger' : 'primary'} onClick={() => {
                      setJoiningTitle(lc.title);
                      toast.success('Opened simulated live classroom preview.');
                    }}>
                      <ExternalLink className="h-3.5 w-3.5" /> Join Class
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Simulated Classroom Modal */}
      <Modal
        open={Boolean(joiningTitle)}
        onClose={() => setJoiningTitle(null)}
        title={joiningTitle || 'Live Classroom'}
        subtitle="Preview Mode — Google Meet / Zoom Embed Ready"
        footer={<Button onClick={() => setJoiningTitle(null)}>Leave Preview Room</Button>}
      >
        <div className="rounded-lg bg-navy text-white p-10 text-center space-y-3">
          <Radio className="h-10 w-10 text-gold mx-auto" />
          <h4 className="font-display text-xl font-semibold">Live Stream Preview Connected</h4>
          <p className="text-xs text-white/75 max-w-md mx-auto">
            In production, this screen launches the authenticated Zoom / Google Meet classroom with automatic attendance logging and cloud recording sync into Catch Up Learning.
          </p>
        </div>
      </Modal>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Schedule Live Session"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!title.trim()) return;
              addLiveClass({
                title: title.trim(), batchId, subjectId, teacherId: state.session?.userId || 't-1',
                scheduledDate: TODAY_ISO, startTime, endTime, provider,
                meetingUrl: `https://meet.google.com/demo-${Date.now().toString(36)}`,
                status: 'upcoming', chapterHint: 'Interactive Doubt & Board Revision',
              });
              setTitle('');
              setOpen(false);
            }}>Schedule</Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Label>Session Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Board Paper Rapid Revision" /></div>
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
          <div><Label>Start Time</Label><Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} /></div>
          <div><Label>End Time</Label><Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} /></div>
          <div className="sm:col-span-2">
            <Label>Meeting Provider</Label>
            <Select value={provider} onChange={(e) => setProvider(e.target.value as 'Google Meet' | 'Zoom')}>
              <option value="Google Meet">Google Meet</option>
              <option value="Zoom">Zoom</option>
            </Select>
          </div>
        </div>
      </Modal>
    </div>
  );
};
