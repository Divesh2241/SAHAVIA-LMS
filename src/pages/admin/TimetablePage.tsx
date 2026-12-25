import React, { useMemo, useState } from 'react';
import { AlertCircle, Bell, CalendarDays, Edit3, Plus, Radio } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { DAY_NAMES, formatTime12 } from '@/lib/utils';
import { TimetableSlot } from '@/types/domain';
import { toast } from 'sonner';

export const TimetablePage: React.FC = () => {
  const { state, updateTimetableSlot, addTimetableSlot } = useApp();
  const [batchId, setBatchId] = useState(state.batches[0]?.id || 'batch-12-com');
  const [editing, setEditing] = useState<TimetableSlot | null>(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editReason, setEditReason] = useState('Faculty room swap for board revision workshop.');

  const [addOpen, setAddOpen] = useState(false);
  const [newDay, setNewDay] = useState<1 | 2 | 3 | 4 | 5 | 6>(6);
  const [newStart, setNewStart] = useState('14:00');
  const [newEnd, setNewEnd] = useState('15:00');
  const [newRoom, setNewRoom] = useState('Room 301');
  const [newSub, setNewSub] = useState('sub-12-acc');
  const [newTeacher, setNewTeacher] = useState('t-1');
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);

  const batchSlots = useMemo(
    () => state.timetable.filter((s) => s.batchId === batchId).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [state.timetable, batchId]
  );

  // Detect live conflicts across entire campus timetable
  const campusConflicts = useMemo(() => {
    const issues: string[] = [];
    const list = state.timetable;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (a.dayOfWeek !== b.dayOfWeek) continue;
        if (a.startTime < b.endTime && b.startTime < a.endTime) {
          if (a.teacherId === b.teacherId) issues.push(`Teacher clash on ${DAY_NAMES[a.dayOfWeek]} (${a.startTime})`);
          if (a.room === b.room) issues.push(`Room ${a.room} clash on ${DAY_NAMES[a.dayOfWeek]} (${a.startTime})`);
        }
      }
    }
    return issues;
  }, [state.timetable]);

  const openEdit = (slot: TimetableSlot) => {
    setEditing(slot);
    setEditStart(slot.startTime);
    setEditEnd(slot.endTime);
    setEditRoom(slot.room);
    setEditReason('Updated timing/room — please arrive 5 minutes early.');
  };

  const saveEdit = () => {
    if (!editing) return;
    updateTimetableSlot(
      editing.id,
      { startTime: editStart, endTime: editEnd, room: editRoom },
      editReason
    );
    setEditing(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addTimetableSlot({
      batchId,
      subjectId: newSub,
      teacherId: newTeacher,
      dayOfWeek: newDay,
      startTime: newStart,
      endTime: newEnd,
      room: newRoom,
      topicHint: 'Revision & Doubt Clinic',
      isLiveEnabled: true,
      meetingProvider: 'Google Meet',
    });
    if (!res.ok) {
      setConflictMsg(res.conflict || 'Scheduling conflict detected.');
      toast.error(res.conflict || 'Conflict detected!');
    } else {
      setConflictMsg(null);
      setAddOpen(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations · Scheduling Engine"
        title="Weekly Timetable & Conflict Detection"
        description="Edit any class slot to immediately broadcast schedule updates to affected teachers, students, and parents (Scenario 6)."
        actions={
          <>
            <Select className="w-56" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
            </Select>
            <Button size="sm" onClick={() => { setConflictMsg(null); setAddOpen(true); }}>
              <Plus className="h-3.5 w-3.5" /> Add Slot
            </Button>
          </>
        }
      />

      {campusConflicts.length > 0 ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span><strong>{campusConflicts.length} scheduling conflict(s) detected:</strong> {campusConflicts[0]}</span>
        </div>
      ) : (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 dark:bg-emerald-950/30 dark:border-emerald-800/60 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0" />
          <span>Zero room or teacher overlaps detected across all {state.timetable.length} campus timetable slots.</span>
        </div>
      )}

      {/* Weekly 6-day grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {([1, 2, 3, 4, 5, 6] as const).map((dow) => {
          const slots = batchSlots.filter((s) => s.dayOfWeek === dow);
          const isToday = dow === 6;
          return (
            <Card key={dow} className={isToday ? 'border-navy/40 dark:border-gold/50' : ''}>
              <div className={`px-4 py-3 border-b border-border flex items-center justify-between ${isToday ? 'bg-navy-50/70 dark:bg-gold/10' : 'bg-surface-muted/50'}`}>
                <span className="font-semibold text-sm text-foreground">{DAY_NAMES[dow]}</span>
                {isToday ? <Badge tone="gold">Today · 26 Dec</Badge> : <Badge tone="neutral">{slots.length} classes</Badge>}
              </div>
              <div className="p-3 space-y-2.5">
                {slots.map((slot) => {
                  const sub = state.subjects.find((s) => s.id === slot.subjectId);
                  const teacher = state.teachers.find((t) => t.id === slot.teacherId);
                  return (
                    <div
                      key={slot.id}
                      className="p-3 rounded-md border border-border bg-surface hover:border-navy/30 transition-colors space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-foreground">{sub?.name}</div>
                          <div className="text-[11px] text-muted-foreground">{teacher?.fullName} · {slot.room}</div>
                        </div>
                        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => openEdit(slot)}>
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-medium text-navy dark:text-gold">
                          {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                        </span>
                        {slot.isLiveEnabled && (
                          <Badge tone="danger" className="text-[9px]"><Radio className="h-2.5 w-2.5" /> {slot.meetingProvider || 'Live'}</Badge>
                        )}
                      </div>
                      {slot.rescheduledNote && (
                        <div className="text-[10px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded px-2 py-1 flex items-center gap-1">
                          <Bell className="h-3 w-3 shrink-0" /> {slot.rescheduledNote}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Reschedule Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Reschedule Class & Notify Stakeholders"
        subtitle="Automatically alerts assigned teacher, all batch students, and linked parents"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit}><Bell className="h-3.5 w-3.5" /> Save & Broadcast Update</Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Start Time</Label><Input type="time" value={editStart} onChange={(e) => setEditStart(e.target.value)} /></div>
            <div><Label>End Time</Label><Input type="time" value={editEnd} onChange={(e) => setEditEnd(e.target.value)} /></div>
          </div>
          <div><Label>Room Allocation</Label><Input value={editRoom} onChange={(e) => setEditRoom(e.target.value)} /></div>
          <div><Label>Reason / Note for Students & Parents</Label><Input value={editReason} onChange={(e) => setEditReason(e.target.value)} /></div>
        </div>
      </Modal>

      {/* Add Slot Modal with live conflict guard */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Timetable Slot"
        subtitle="Checks teacher, classroom, and batch overlaps automatically before saving"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Check & Schedule</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-3.5">
          {conflictMsg && (
            <div className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {conflictMsg}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Day</Label>
              <Select value={newDay} onChange={(e) => setNewDay(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6)}>
                {[1, 2, 3, 4, 5, 6].map((d) => <option key={d} value={d}>{DAY_NAMES[d]}</option>)}
              </Select>
            </div>
            <div><Label>Room</Label><Input value={newRoom} onChange={(e) => setNewRoom(e.target.value)} /></div>
            <div><Label>Start Time</Label><Input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} /></div>
            <div><Label>End Time</Label><Input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} /></div>
          </div>
          <div>
            <Label>Subject</Label>
            <Select value={newSub} onChange={(e) => setNewSub(e.target.value)}>
              {state.subjects.map((s) => <option key={s.id} value={s.id}>{s.name} (Class {s.classLevel})</option>)}
            </Select>
          </div>
          <div>
            <Label>Faculty</Label>
            <Select value={newTeacher} onChange={(e) => setNewTeacher(e.target.value)}>
              {state.teachers.map((t) => <option key={t.id} value={t.id}>{t.fullName} ({t.department})</option>)}
            </Select>
          </div>
        </form>
      </Modal>
    </div>
  );
};
