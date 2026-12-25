import React, { useState } from 'react';
import { DoorOpen, Layers, Plus, Users } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, ProgressBar, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { Stream } from '@/types/domain';

export const BatchesPage: React.FC = () => {
  const { state, addBatch, updateBatch } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [classLevel, setClassLevel] = useState<9 | 10 | 11 | 12>(12);
  const [stream, setStream] = useState<Stream>('Commerce');
  const [room, setRoom] = useState('Room 303');
  const [scheduleSummary, setScheduleSummary] = useState('Mon–Sat · 02:30 PM – 05:30 PM');
  const [capacity, setCapacity] = useState(25);
  const [classTeacherId, setClassTeacherId] = useState('t-1');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    addBatch({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      classLevel,
      stream,
      room,
      scheduleSummary,
      capacity,
      classTeacherId,
      subjectIds: state.subjects.filter((s) => s.classLevel === classLevel && (s.stream === stream || s.stream === 'Foundation')).map((s) => s.id),
      academicYear: '2026-27',
    });
    setName('');
    setCode('');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration · Structure"
        title="Batches & Classrooms"
        description="Configure active batches, class teachers, capacity utilization, subjects, and Sector 7 campus rooms."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Create Batch
          </Button>
        }
      />

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.batches.map((b) => {
          const enrolled = state.students.filter((s) => s.batchId === b.id && s.isActive).length;
          const pct = Math.round((enrolled / b.capacity) * 100);
          const teacher = state.teachers.find((t) => t.id === b.classTeacherId);
          const subs = b.subjectIds.map((id) => state.subjects.find((s) => s.id === id)?.name).filter(Boolean);
          return (
            <Card key={b.id}>
              <CardHeader>
                <div>
                  <CardTitle>{b.name}</CardTitle>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{b.scheduleSummary}</p>
                </div>
                <Badge tone="navy">{b.code}</Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-md bg-surface-muted/60 border border-border">
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1"><DoorOpen className="h-3 w-3" /> Room</div>
                    <div className="font-semibold mt-0.5">{b.room}</div>
                  </div>
                  <div className="p-2.5 rounded-md bg-surface-muted/60 border border-border">
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3" /> Strength</div>
                    <div className="font-semibold mt-0.5 tabular-nums">{enrolled} / {b.capacity} seats</div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-muted-foreground">Seat Occupancy</span>
                    <span className="font-medium tabular-nums">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} tone={pct >= 90 ? 'burgundy' : 'success'} />
                </div>

                <div className="space-y-1.5">
                  <Label className="mb-0">Class Teacher</Label>
                  <Select
                    value={b.classTeacherId}
                    onChange={(e) => updateBatch(b.id, { classTeacherId: e.target.value })}
                  >
                    {state.teachers.map((t) => (
                      <option key={t.id} value={t.id}>{t.fullName} ({t.department})</option>
                    ))}
                  </Select>
                  {teacher && <div className="text-[10px] text-muted-foreground">{teacher.qualification} · {teacher.phone}</div>}
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {subs.map((s) => (
                    <Badge key={s} tone="neutral"><Layers className="h-2.5 w-2.5" /> {s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create New Batch"
        subtitle="Automatically maps relevant subjects for the chosen class & stream"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Create Batch</Button>
          </>
        }
      >
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3.5">
          <div><Label>Batch Name *</Label><Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Class 12 Commerce Evening" /></div>
          <div><Label>Short Code *</Label><Input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="12-COM-E" /></div>
          <div>
            <Label>Class Level</Label>
            <Select value={classLevel} onChange={(e) => setClassLevel(Number(e.target.value) as 9 | 10 | 11 | 12)}>
              {[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
            </Select>
          </div>
          <div>
            <Label>Stream</Label>
            <Select value={stream} onChange={(e) => setStream(e.target.value as Stream)}>
              <option value="Foundation">Foundation</option>
              <option value="Commerce">Commerce</option>
              <option value="Science">Science</option>
            </Select>
          </div>
          <div><Label>Assigned Room</Label><Input value={room} onChange={(e) => setRoom(e.target.value)} /></div>
          <div><Label>Max Capacity</Label><Input type="number" min={5} max={80} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} /></div>
          <div className="sm:col-span-2"><Label>Schedule Summary</Label><Input value={scheduleSummary} onChange={(e) => setScheduleSummary(e.target.value)} /></div>
          <div className="sm:col-span-2">
            <Label>Class Teacher</Label>
            <Select value={classTeacherId} onChange={(e) => setClassTeacherId(e.target.value)}>
              {state.teachers.map((t) => <option key={t.id} value={t.id}>{t.fullName} — {t.department}</option>)}
            </Select>
          </div>
        </form>
      </Modal>
    </div>
  );
};
