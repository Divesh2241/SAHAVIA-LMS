import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarClock, Clock, MapPin, Plus, Search, Trash2, User, Users } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Select, Textarea } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import {
  getSlotsForStudentOnDate,
  TMS_TODAY,
  TMS_UPCOMING_DAYS,
  TmsTimetableSlot,
  timeToMinutes,
} from '@/data/tmsSeed';
import { cn } from '@/lib/utils';

const DOW_LABELS: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

const TEACHERS = ['Ashish Rathi', 'Neha Malhotra', 'Sandeep Hooda', 'Vishal', 'Rajeev Khatri', 'Gourav Sharma'];

export const TmsTimetablePage: React.FC = () => {
  const { state, addTimetableSlot, rescheduleSlot, deleteTimetableSlot } = useTms();
  const role = state.activeRole;
  const isStaff = role === 'admin' || role === 'teacher';
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const [selectedDate, setSelectedDate] = useState(TMS_TODAY);
  const [batchFilter, setBatchFilter] = useState('batch-12-com');

  // Extra Class modal state
  const [extraOpen, setExtraOpen] = useState(false);
  const [targetScope, setTargetScope] = useState<'batch' | 'individual'>('batch');
  const [exBatchId, setExBatchId] = useState('batch-12-com');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(['tms-stu-18']);
  const [stuSearch, setStuSearch] = useState('');
  const [exDate, setExDate] = useState(TMS_TODAY);
  const [exStart, setExStart] = useState('05:00 PM');
  const [exEnd, setExEnd] = useState('06:00 PM');
  const [exSubject, setExSubject] = useState('Accountancy (Extra Revision)');
  const [exTeacher, setExTeacher] = useState('Ashish Rathi');
  const [exRoom, setExRoom] = useState('Room 1');
  const [exTopic, setExTopic] = useState('');
  const [exNote, setExNote] = useState('');

  // Regular weekly class modal
  const [regOpen, setRegOpen] = useState(false);
  const [regBatch, setRegBatch] = useState('batch-12-com');
  const [regDow, setRegDow] = useState(1);
  const [regStart, setRegStart] = useState('12:00 PM');
  const [regEnd, setRegEnd] = useState('01:00 PM');
  const [regSubject, setRegSubject] = useState('Economics');
  const [regTeacher, setRegTeacher] = useState('Sandeep Hooda');
  const [regRoom, setRegRoom] = useState('Room 1');
  const [regTopic, setRegTopic] = useState('');

  // Reschedule / Change modal
  const [editingSlot, setEditingSlot] = useState<TmsTimetableSlot | null>(null);
  const [edDate, setEdDate] = useState(TMS_TODAY);
  const [edStart, setEdStart] = useState('');
  const [edEnd, setEdEnd] = useState('');
  const [edRoom, setEdRoom] = useState('');
  const [edTeacher, setEdTeacher] = useState('');
  const [edNote, setEdNote] = useState('');
  const [edCancel, setEdCancel] = useState(false);

  const studentOptions = useMemo(() => {
    const q = stuSearch.trim().toLowerCase();
    return state.students
      .filter((s) => !q || s.fullName.toLowerCase().includes(q) || String(s.rollNo).includes(q))
      .slice(0, 12);
  }, [state.students, stuSearch]);

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // =========================================================================
  // STUDENT & PARENT VIEW — Clean Date-Strip CLASSES Box + Weekly Schedule
  // =========================================================================
  if (!isStaff) {
    const activeSlots = getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, selectedDate);
    const weeklyByDay = [1, 2, 3, 4, 5, 6].map((dow) => ({
      dow,
      label: DOW_LABELS[dow],
      slots: state.timetable
        .filter((s) => !s.date && s.targetScope === 'batch' && s.batchId === student.batchId && s.dayOfWeek === dow)
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    }));
    const batch = state.batches.find((b) => b.id === student.batchId);

    return (
      <div className="space-y-8">
        <PageHeader
          eyebrow={`${batch?.name || `Class ${student.classLevel}`} · ${role === 'parent' ? `Parent of ${student.fullName}` : student.fullName}`}
          title="Classes & Timetable"
          description="Daily schedule, extra classes assigned to your batch or individually, and any timing changes."
        />

        {/* Interactive 5-Date CLASSES Card */}
        <Card className="overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-border bg-surface-muted/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
              <span className="eyebrow-dot" />
              <span>Classes by Date</span>
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:gap-2 w-full sm:w-auto min-w-0">
              {TMS_UPCOMING_DAYS.map((d) => {
                const slotsForDay = getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, d.date);
                const hasSpecial = slotsForDay.some((s) => s.kind === 'extra' || s.kind === 'rescheduled' || s.kind === 'cancelled');
                const active = selectedDate === d.date;
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={cn(
                      'px-1 sm:px-3 py-2 rounded-[3px] border text-center transition-colors relative min-w-0 sm:min-w-[58px]',
                      active
                        ? 'bg-ink text-white border-ink dark:bg-copper dark:border-copper'
                        : 'bg-surface text-foreground border-border hover:border-ink/40'
                    )}
                  >
                    <div className={cn('text-[9.5px] sm:text-[10px] uppercase tracking-[0.04em] sm:tracking-[0.06em] font-semibold', active ? 'text-white/70' : 'text-muted-foreground')}>
                      {d.dayShort}
                    </div>
                    <div className="font-display text-[15px] sm:text-[17px] font-medium leading-tight mt-0.5 tabular-nums">{d.dayNum}</div>
                    {hasSpecial && (
                      <span
                        className={cn(
                          'absolute top-1 right-1 sm:top-1.5 sm:right-1.5 h-1.5 w-1.5 rounded-full',
                          active ? 'bg-[#E8A985]' : 'bg-copper'
                        )}
                        title="Extra or rescheduled class"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-border">
            {activeSlots.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13.5px] text-muted-foreground">
                No classes scheduled for this date.
              </div>
            ) : (
              activeSlots.map((sl) => (
                <div
                  key={sl.id}
                  className={cn(
                    'px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3',
                    sl.kind === 'extra' && 'bg-copper-50/45 dark:bg-copper/10',
                    sl.kind === 'cancelled' && 'opacity-60'
                  )}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className={cn('font-display text-[16px] font-semibold text-foreground', sl.kind === 'cancelled' && 'line-through')}>
                        {sl.subject}
                      </span>
                      {sl.kind === 'extra' && (
                        <Badge tone="gold">
                          {sl.targetScope === 'individual' ? 'Personal Extra Class' : 'Extra Class'}
                        </Badge>
                      )}
                      {sl.kind === 'rescheduled' && <Badge tone="warning">Rescheduled</Badge>}
                      {sl.kind === 'cancelled' && <Badge tone="danger">Cancelled</Badge>}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {sl.teacher}</span>
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {sl.room}</span>
                      <span>{sl.topic}</span>
                    </div>
                    {sl.note && <div className="text-[12px] text-copper-700 dark:text-copper-300">{sl.note}</div>}
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="text-[13.5px] font-semibold text-foreground tabular-nums">
                      {sl.startTime} – {sl.endTime}
                    </div>
                    {sl.originalTime && (
                      <div className="text-[11.5px] text-muted-foreground line-through tabular-nums">
                        Was {sl.originalTime}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Weekly Timetable Overview */}
        <div className="space-y-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Weekly Regular Timetable (Mon – Sat)
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {weeklyByDay.map((d) => (
              <Card key={d.dow} className="overflow-hidden">
                <CardHeader className="px-5 py-3 bg-surface-muted/40">
                  <CardTitle className="text-[13.5px]">{d.label}</CardTitle>
                  <span className="text-[11.5px] text-muted-foreground tabular-nums">{d.slots.length} classes</span>
                </CardHeader>
                <CardContent className="p-0 divide-y divide-border">
                  {d.slots.length === 0 ? (
                    <div className="px-5 py-4 text-[12.5px] text-muted-foreground">Self-study day</div>
                  ) : (
                    d.slots.map((sl) => (
                      <div key={sl.id} className="px-5 py-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-semibold text-foreground">{sl.subject}</span>
                          <span className="text-[11.5px] font-semibold text-copper-700 dark:text-copper-300 tabular-nums shrink-0">
                            {sl.startTime}
                          </span>
                        </div>
                        <div className="text-[12px] text-muted-foreground mt-0.5">{sl.teacher} · {sl.room}</div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ADMIN / TEACHER VIEW — Timetable Builder + Extra Class & Reschedule Engine
  // =========================================================================
  const specialSlots = state.timetable
    .filter((s) => Boolean(s.date))
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  const batchWeekly = [1, 2, 3, 4, 5, 6].map((dow) => ({
    dow,
    label: DOW_LABELS[dow],
    slots: state.timetable
      .filter((s) => !s.date && s.batchId === batchFilter && s.dayOfWeek === dow)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
  }));

  const openReschedule = (sl: TmsTimetableSlot) => {
    setEditingSlot(sl);
    setEdDate(TMS_TODAY);
    setEdStart(sl.startTime);
    setEdEnd(sl.endTime);
    setEdRoom(sl.room);
    setEdTeacher(sl.teacher);
    setEdNote('');
    setEdCancel(false);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Classes 11 & 12 · Schedule & Instant Alerts"
        title="Timetable & Extra Classes"
        description="Build weekly timetables, reschedule classes, or assign extra sessions to an entire batch or individual students."
        actions={
          <>
            <Button variant="outline" onClick={() => setRegOpen(true)}>
              <Plus className="h-4 w-4" /> Add Weekly Class
            </Button>
            <Button onClick={() => setExtraOpen(true)}>
              <CalendarClock className="h-4 w-4" /> Schedule Extra Class <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </>
        }
      />

      {/* Active Extra & Rescheduled Classes */}
      <Card>
        <CardHeader className="px-6 py-4">
          <div>
            <CardTitle>Scheduled Extra &amp; Changed Classes ({specialSlots.length})</CardTitle>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              Immediately visible at the top of affected Students&apos; &amp; Parents&apos; dashboards.
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {specialSlots.length === 0 ? (
            <div className="px-6 py-8 text-center text-[13px] text-muted-foreground">No extra classes or schedule changes yet.</div>
          ) : (
            specialSlots.map((sl) => {
              const b = state.batches.find((x) => x.id === sl.batchId);
              const names = sl.targetStudentIds?.map((id) => state.students.find((s) => s.id === id)?.fullName).filter(Boolean) || [];
              return (
                <div key={sl.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[14.5px] text-foreground">{sl.subject}</span>
                      <Badge tone={sl.kind === 'extra' ? 'gold' : sl.kind === 'cancelled' ? 'danger' : 'warning'}>
                        {sl.kind === 'extra' ? 'Extra Class' : sl.kind === 'cancelled' ? 'Cancelled' : 'Rescheduled'}
                      </Badge>
                      <Badge tone={sl.targetScope === 'individual' ? 'info' : 'navy'}>
                        {sl.targetScope === 'individual'
                          ? `${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''}`
                          : `Batch ${b?.code || ''}`}
                      </Badge>
                    </div>
                    <div className="text-[12.5px] text-muted-foreground">
                      {sl.date} · {sl.startTime} – {sl.endTime} · {sl.teacher} · {sl.room}
                      {sl.originalTime ? ` (was ${sl.originalTime})` : ''}
                    </div>
                    {sl.note && <div className="text-[12px] text-copper-700 dark:text-copper-300">{sl.note}</div>}
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => deleteTimetableSlot(sl.id)} title="Remove">
                    <Trash2 className="h-4 w-4 text-oxide" />
                  </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Batch Weekly Timetable Builder */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Weekly Timetable Builder
          </div>
          <div className="flex flex-wrap gap-1.5">
            {state.batches.map((b) => (
              <button
                key={b.id}
                onClick={() => setBatchFilter(b.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-[3px] border text-[12.5px] font-medium transition-colors',
                  batchFilter === b.id
                    ? 'bg-ink text-white border-ink dark:bg-copper dark:border-copper'
                    : 'bg-surface text-foreground border-border hover:border-ink/40'
                )}
              >
                {b.code}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {batchWeekly.map((d) => (
            <Card key={d.dow} className="overflow-hidden">
              <CardHeader className="px-5 py-3 bg-surface-muted/40">
                <CardTitle className="text-[13.5px]">{d.label}</CardTitle>
                <span className="text-[11.5px] text-muted-foreground tabular-nums">{d.slots.length} classes</span>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                {d.slots.length === 0 ? (
                  <div className="px-5 py-4 text-[12.5px] text-muted-foreground">No regular class</div>
                ) : (
                  d.slots.map((sl) => (
                    <div key={sl.id} className="px-5 py-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[13.5px] font-semibold text-foreground">{sl.subject}</div>
                          <div className="text-[12px] text-muted-foreground mt-0.5">{sl.teacher} · {sl.room}</div>
                        </div>
                        <span className="text-[12px] font-semibold text-copper-700 dark:text-copper-300 tabular-nums shrink-0">
                          {sl.startTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="h-7 px-2.5 text-[11.5px]" onClick={() => openReschedule(sl)}>
                          <Clock className="h-3 w-3" /> Change / Reschedule
                        </Button>
                        <button
                          onClick={() => deleteTimetableSlot(sl.id)}
                          className="p-1.5 rounded-[3px] text-muted-foreground hover:text-oxide hover:bg-oxide-50 transition-colors"
                          title="Delete weekly class"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Modal: Schedule Extra Class (Entire Batch OR Individual Students!) */}
      <Modal
        open={extraOpen}
        onClose={() => setExtraOpen(false)}
        title="Schedule Extra Class"
        subtitle="Shows immediately on targeted Students' & Parents' home dashboards and timetable."
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setExtraOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!exSubject.trim()) return;
                if (targetScope === 'individual' && selectedStudentIds.length === 0) return;
                addTimetableSlot({
                  batchId: exBatchId,
                  targetScope,
                  targetStudentIds: targetScope === 'individual' ? selectedStudentIds : undefined,
                  date: exDate,
                  startTime: exStart,
                  endTime: exEnd,
                  subject: exSubject.trim(),
                  teacher: exTeacher,
                  room: exRoom.trim() || 'Room 1',
                  topic: exTopic.trim() || 'Extra revision & doubt clearing',
                  kind: 'extra',
                  note: exNote.trim() || undefined,
                });
                setExtraOpen(false);
                setExTopic('');
                setExNote('');
              }}
            >
              Send Extra Class <ArrowUpRight className="h-4 w-4" />
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTargetScope('batch')}
              className={cn(
                'p-3 rounded-[3px] border text-left transition-colors flex items-center gap-2.5',
                targetScope === 'batch' ? 'bg-ink text-white border-ink' : 'bg-surface border-border text-foreground'
              )}
            >
              <Users className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-[13px] font-semibold">Entire Batch</div>
                <div className={cn('text-[11px]', targetScope === 'batch' ? 'text-white/65' : 'text-muted-foreground')}>All 25 students in batch</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setTargetScope('individual')}
              className={cn(
                'p-3 rounded-[3px] border text-left transition-colors flex items-center gap-2.5',
                targetScope === 'individual' ? 'bg-ink text-white border-ink' : 'bg-surface border-border text-foreground'
              )}
            >
              <User className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-[13px] font-semibold">Individual Student(s)</div>
                <div className={cn('text-[11px]', targetScope === 'individual' ? 'text-white/65' : 'text-muted-foreground')}>
                  {selectedStudentIds.length} selected
                </div>
              </div>
            </button>
          </div>

          {targetScope === 'batch' ? (
            <div>
              <Label>Select Batch</Label>
              <Select value={exBatchId} onChange={(e) => setExBatchId(e.target.value)}>
                {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
              </Select>
            </div>
          ) : (
            <div className="space-y-2 border border-border rounded-[3px] p-3 bg-surface-muted/35">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-2.5" />
                <Input
                  className="pl-8 h-8 text-[12.5px] bg-surface"
                  placeholder="Search student by name or roll no..."
                  value={stuSearch}
                  onChange={(e) => setStuSearch(e.target.value)}
                />
              </div>
              <div className="max-h-36 overflow-y-auto grid sm:grid-cols-2 gap-1.5">
                {studentOptions.map((s) => {
                  const checked = selectedStudentIds.includes(s.id);
                  const b = state.batches.find((x) => x.id === s.batchId);
                  return (
                    <label
                      key={s.id}
                      className={cn(
                        'flex items-center gap-2 px-2.5 py-1.5 rounded-[2px] border text-[12px] cursor-pointer',
                        checked ? 'border-copper bg-copper-50/70' : 'border-border bg-surface'
                      )}
                    >
                      <input type="checkbox" checked={checked} onChange={() => toggleStudent(s.id)} className="accent-[#C87143]" />
                      <span className="truncate font-medium">{s.fullName}</span>
                      <span className="text-[10.5px] text-muted-foreground ml-auto shrink-0">{b?.code}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            <div><Label>Date</Label><Input type="date" value={exDate} onChange={(e) => setExDate(e.target.value)} /></div>
            <div><Label>Start Time</Label><Input value={exStart} onChange={(e) => setExStart(e.target.value)} placeholder="05:00 PM" /></div>
            <div><Label>End Time</Label><Input value={exEnd} onChange={(e) => setExEnd(e.target.value)} placeholder="06:00 PM" /></div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div><Label>Subject *</Label><Input value={exSubject} onChange={(e) => setExSubject(e.target.value)} /></div>
            <div>
              <Label>Teacher</Label>
              <Select value={exTeacher} onChange={(e) => setExTeacher(e.target.value)}>
                {TEACHERS.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
            <div><Label>Room</Label><Input value={exRoom} onChange={(e) => setExRoom(e.target.value)} /></div>
          </div>

          <div><Label>Topic</Label><Input value={exTopic} onChange={(e) => setExTopic(e.target.value)} placeholder="e.g. Board numericals & doubt session" /></div>
          <div><Label>Note to Students &amp; Parents (optional)</Label><Textarea className="min-h-[64px]" value={exNote} onChange={(e) => setExNote(e.target.value)} placeholder="Bring practice register and worksheet 3." /></div>
        </div>
      </Modal>

      {/* Modal: Add Weekly Regular Class */}
      <Modal
        open={regOpen}
        onClose={() => setRegOpen(false)}
        title="Add Weekly Class"
        footer={
          <>
            <Button variant="outline" onClick={() => setRegOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!regSubject.trim()) return;
                addTimetableSlot({
                  batchId: regBatch,
                  targetScope: 'batch',
                  dayOfWeek: Number(regDow),
                  startTime: regStart,
                  endTime: regEnd,
                  subject: regSubject.trim(),
                  teacher: regTeacher,
                  room: regRoom,
                  topic: regTopic.trim() || 'Regular syllabus lecture',
                  kind: 'regular',
                });
                setRegOpen(false);
                setRegTopic('');
              }}
            >
              Add to Timetable
            </Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <Label>Batch</Label>
            <Select value={regBatch} onChange={(e) => setRegBatch(e.target.value)}>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Day</Label>
            <Select value={regDow} onChange={(e) => setRegDow(Number(e.target.value))}>
              {Object.entries(DOW_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </div>
          <div><Label>Start Time</Label><Input value={regStart} onChange={(e) => setRegStart(e.target.value)} /></div>
          <div><Label>End Time</Label><Input value={regEnd} onChange={(e) => setRegEnd(e.target.value)} /></div>
          <div><Label>Subject *</Label><Input value={regSubject} onChange={(e) => setRegSubject(e.target.value)} /></div>
          <div>
            <Label>Teacher</Label>
            <Select value={regTeacher} onChange={(e) => setRegTeacher(e.target.value)}>
              {TEACHERS.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <div><Label>Room</Label><Input value={regRoom} onChange={(e) => setRegRoom(e.target.value)} /></div>
          <div><Label>Topic</Label><Input value={regTopic} onChange={(e) => setRegTopic(e.target.value)} placeholder="Chapter / unit" /></div>
        </div>
      </Modal>

      {/* Modal: Reschedule or Cancel Specific Date */}
      {editingSlot && (
        <Modal
          open
          onClose={() => setEditingSlot(null)}
          title={`Change Class — ${editingSlot.subject}`}
          subtitle="Updates that specific date and notifies affected students and parents."
          footer={
            <>
              <Button variant="outline" onClick={() => setEditingSlot(null)}>Cancel</Button>
              <Button
                variant={edCancel ? 'danger' : 'primary'}
                onClick={() => {
                  rescheduleSlot(editingSlot.id, {
                    date: edDate,
                    startTime: edStart,
                    endTime: edEnd,
                    room: edRoom,
                    teacher: edTeacher,
                    note: edNote.trim() || undefined,
                    cancel: edCancel,
                  });
                  setEditingSlot(null);
                }}
              >
                {edCancel ? 'Mark Cancelled' : 'Save Change & Notify'}
              </Button>
            </>
          }
        >
          <div className="space-y-3.5">
            <div><Label>Date of Change</Label><Input type="date" value={edDate} onChange={(e) => setEdDate(e.target.value)} /></div>
            <label className="flex items-center gap-2 text-[13px] font-medium text-oxide cursor-pointer">
              <input type="checkbox" checked={edCancel} onChange={(e) => setEdCancel(e.target.checked)} className="accent-[#A8322D]" />
              Cancel this class on selected date
            </label>
            {!edCancel && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>New Start Time</Label><Input value={edStart} onChange={(e) => setEdStart(e.target.value)} /></div>
                <div><Label>New End Time</Label><Input value={edEnd} onChange={(e) => setEdEnd(e.target.value)} /></div>
                <div><Label>Room</Label><Input value={edRoom} onChange={(e) => setEdRoom(e.target.value)} /></div>
                <div>
                  <Label>Teacher</Label>
                  <Select value={edTeacher} onChange={(e) => setEdTeacher(e.target.value)}>
                    {TEACHERS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </Select>
                </div>
              </div>
            )}
            <div><Label>Reason / Note</Label><Input value={edNote} onChange={(e) => setEdNote(e.target.value)} placeholder="e.g. Faculty meeting shift" /></div>
          </div>
        </Modal>
      )}
    </div>
  );
};
