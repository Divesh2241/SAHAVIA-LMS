import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  MapPin,
  Send,
  User,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { AttendanceRing } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import {
  getSlotsForStudentOnDate,
  getVisibleNoticesForRole,
  TMS_CALENDAR_DAYS,
  TMS_TODAY,
  TMS_UPCOMING_DAYS,
  TmsStudent,
  TmsTimetableSlot,
} from '@/data/tmsSeed';
import { cn, formatINR } from '@/lib/utils';

/** Reusable crisp architectural CLASSES card with 5 interactive date tabs on top */
const ClassesDateBox: React.FC<{
  timetable: TmsTimetableSlot[];
  student: TmsStudent;
  onViewAll: () => void;
}> = ({ timetable, student, onViewAll }) => {
  const [pickedDate, setPickedDate] = useState(TMS_TODAY);
  const activeDayMeta = TMS_UPCOMING_DAYS.find((d) => d.date === pickedDate) || TMS_UPCOMING_DAYS[0];
  const slots = getSlotsForStudentOnDate(timetable, student.id, student.batchId, pickedDate);

  return (
    <Card className="overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-border bg-surface-muted/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
            <span className="eyebrow-dot" />
            <span>Classes</span>
          </div>
          <div className="text-[12.5px] text-muted-foreground">
            {activeDayMeta.dayShort}, {activeDayMeta.dayNum} {activeDayMeta.month} · {slots.length} session{slots.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 w-full sm:w-auto min-w-0">
          {TMS_UPCOMING_DAYS.map((d) => {
            const daySlots = getSlotsForStudentOnDate(timetable, student.id, student.batchId, d.date);
            const hasSpecial = daySlots.some((s) => s.kind === 'extra' || s.kind === 'rescheduled' || s.kind === 'cancelled');
            const active = pickedDate === d.date;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setPickedDate(d.date)}
                className={cn(
                  'relative px-1 sm:px-3.5 py-2 rounded-[3px] border text-center transition-colors min-w-0 sm:min-w-[58px]',
                  active
                    ? 'bg-ink text-white border-ink dark:bg-copper dark:border-copper'
                    : 'bg-surface text-foreground border-border hover:border-ink/40'
                )}
              >
                <div className={cn('text-[9.5px] sm:text-[10px] uppercase tracking-[0.04em] sm:tracking-[0.06em] font-semibold', active ? 'text-white/70' : 'text-muted-foreground')}>
                  {d.dayShort}
                </div>
                <div className="font-display text-[15px] sm:text-[17px] font-medium leading-tight mt-0.5 tabular-nums">
                  {d.dayNum}
                </div>
                {hasSpecial && (
                  <span
                    className={cn('absolute top-1 right-1 sm:top-1.5 sm:right-1.5 h-1.5 w-1.5 rounded-full', active ? 'bg-[#E8A985]' : 'bg-copper')}
                    title="Extra or rescheduled class"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-border">
        {slots.length === 0 ? (
          <div className="px-4 sm:px-6 py-9 text-center text-[13.5px] text-muted-foreground">
            No classes scheduled on this day.
          </div>
        ) : (
          slots.map((sl) => (
            <div
              key={sl.id}
              className={cn(
                'px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 min-w-0',
                sl.kind === 'extra' && 'bg-copper-50/45 dark:bg-copper/10',
                sl.kind === 'cancelled' && 'opacity-60'
              )}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('font-display text-[15.5px] font-semibold text-foreground', sl.kind === 'cancelled' && 'line-through')}>
                    {sl.subject}
                  </span>
                  {sl.kind === 'extra' && (
                    <Badge tone="gold">{sl.targetScope === 'individual' ? 'Personal Extra' : 'Extra Class'}</Badge>
                  )}
                  {sl.kind === 'rescheduled' && <Badge tone="warning">Rescheduled</Badge>}
                  {sl.kind === 'cancelled' && <Badge tone="danger">Cancelled</Badge>}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" /> {sl.teacher}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {sl.room}</span>
                  <span className="truncate">{sl.topic}</span>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="text-[13.5px] font-semibold text-copper-700 dark:text-copper-300 tabular-nums">
                  {sl.startTime} – {sl.endTime}
                </div>
                {sl.originalTime && (
                  <div className="text-[11px] text-muted-foreground line-through tabular-nums">Was {sl.originalTime}</div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-4 sm:px-6 py-3 border-t border-border bg-surface-muted/25 flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <span className="text-muted-foreground inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-copper inline-block" />
          Dot indicates extra or changed class
        </span>
        <button
          onClick={onViewAll}
          className="font-medium text-foreground hover:text-copper inline-flex items-center gap-1 transition-colors"
        >
          <span>Full Timetable</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </Card>
  );
};

export const TmsDashboardPage: React.FC = () => {
  const { state, shareAbsenteesWithParents, sendFeeReminder } = useTms();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(TMS_TODAY);

  const role = state.activeRole;
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  // ALL hooks MUST run unconditionally before any role-based early return!
  const dayAbsentees = useMemo(
    () =>
      state.attendance
        .filter((a) => a.date === selectedDate && a.status === 'absent')
        .map((a) => ({ entry: a, stu: state.students.find((s) => s.id === a.studentId)! }))
        .filter((x) => Boolean(x.stu)),
    [state.attendance, state.students, selectedDate]
  );

  // Upcoming extra/rescheduled classes targeting this student (batch OR individual)
  const upcomingSpecial = state.timetable
    .filter((sl) => {
      if (!sl.date || sl.kind === 'regular') return false;
      if (sl.targetScope === 'individual') return Boolean(sl.targetStudentIds?.includes(student.id));
      return sl.batchId === student.batchId;
    })
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  // =========================================================================
  // 1. STUDENT HOME — Extra Class banner + 5-Date CLASSES box + NO FEE NOTICES
  // =========================================================================
  if (role === 'student') {
    const myHistory = state.attendance.filter((a) => a.studentId === student.id);
    const myPresent = myHistory.filter((a) => a.status === 'present' || a.status === 'late').length;
    const myAttPct = myHistory.length ? Math.round((myPresent / myHistory.length) * 100) : 100;
    const myToday = myHistory.find((a) => a.date === TMS_TODAY);

    const myHw = state.homework.filter((h) => h.batchId === student.batchId);
    const myNotices = getVisibleNoticesForRole(state.notices, 'student', student.batchId);
    const latestTest = state.results.find((r) => r.batchId === student.batchId && r.published);
    const leadSpecial = upcomingSpecial[0];

    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow={`Class ${student.classLevel} · Roll #${student.rollNo} · Saturday, 26 Dec`}
          title={`Hello, ${student.fullName}`}
          description="Your upcoming classes, extra sessions, attendance, homework, and academic notices."
          actions={
            <Button variant="outline" onClick={() => navigate('/tms/timetable')}>
              <span>Full Timetable</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          }
        />

        {/* Top Highlight: Extra Class or Class Change (visible immediately at the top!) */}
        {leadSpecial && (
          <div className="rounded-[4px] sahavia-obsidian text-white p-5 sm:p-6 border border-[#2B2A27] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D98C60]">
                <span className="eyebrow-dot" />
                <span>
                  {leadSpecial.kind === 'extra'
                    ? leadSpecial.targetScope === 'individual'
                      ? 'Personal Extra Class Assigned'
                      : 'Extra Class Scheduled'
                    : leadSpecial.kind === 'cancelled'
                      ? 'Class Cancelled'
                      : 'Class Rescheduled'}
                </span>
              </div>
              <div className="font-display text-[20px] sm:text-[22px] font-medium tracking-[-0.025em]">
                {leadSpecial.subject}
              </div>
              <div className="text-[13px] text-white/70">
                {leadSpecial.date} · {leadSpecial.startTime} – {leadSpecial.endTime} · {leadSpecial.teacher} · {leadSpecial.room}
                {leadSpecial.originalTime ? ` (was ${leadSpecial.originalTime})` : ''}
              </div>
            </div>
            <Button onClick={() => navigate('/tms/timetable')} className="shrink-0">
              <span>View Schedule</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Main Hero Row: Interactive 5-Date CLASSES Box + Attendance Ring */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ClassesDateBox timetable={state.timetable} student={student} onViewAll={() => navigate('/tms/timetable')} />
          </div>

          <Card>
            <CardHeader className="px-6 py-4">
              <CardTitle>My Attendance</CardTitle>
            </CardHeader>
            <CardContent className="px-6 py-7 flex flex-col items-center text-center space-y-4">
              <AttendanceRing percent={myAttPct} size={112} strokeWidth={7} />
              <div className="space-y-1">
                <div className="text-[14px] font-semibold text-foreground tabular-nums">
                  {myPresent} of {myHistory.length} classes attended
                </div>
                <div className="text-[12.5px] text-muted-foreground">
                  Today: <span className="capitalize font-medium text-foreground">{myToday?.status || 'Pending'}</span>
                  {myToday?.arrivalTime ? ` (${myToday.arrivalTime})` : ''}
                </div>
              </div>
              {latestTest && (
                <div className="w-full pt-4 border-t border-border flex items-center justify-between text-[13px]">
                  <span className="text-muted-foreground">Latest Test</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {latestTest.marks[student.id] ?? '—'} / {latestTest.maxMarks}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Homework Assigned + Academic Notifications (ZERO fee notices!) */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="px-6 py-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-copper" />
                <CardTitle>Homework Assigned</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/academics')}>
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myHw.slice(0, 4).map((hw) => {
                const sub = state.submissions.find((s) => s.homeworkId === hw.id && s.studentId === student.id);
                return (
                  <div key={hw.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-foreground truncate">{hw.title}</div>
                      <div className="text-[12px] text-muted-foreground mt-0.5">{hw.subject} · Due {hw.dueDate}</div>
                    </div>
                    <Badge tone={sub?.submitted ? 'success' : 'warning'}>
                      {sub?.submitted ? 'Submitted' : 'Pending'}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-6 py-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-copper" />
                <CardTitle>Notifications</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/notices')}>
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myNotices.slice(0, 4).map((n) => (
                <div key={n.id} className="px-6 py-4 space-y-1">
                  <div className="text-[13.5px] font-semibold text-foreground">{n.title}</div>
                  <p className="text-[12.5px] text-muted-foreground line-clamp-2 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. PARENT HOME — Timetable + Extra Classes + Attendance History + Fees
  // =========================================================================
  if (role === 'parent') {
    const myHistory = state.attendance
      .filter((a) => a.studentId === student.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const myPresent = myHistory.filter((a) => a.status === 'present' || a.status === 'late').length;
    const myAttPct = myHistory.length ? Math.round((myPresent / myHistory.length) * 100) : 100;
    const myToday = myHistory.find((a) => a.date === TMS_TODAY);
    const feeBal = Math.max(0, student.monthlyFee - student.feePaid);
    const myAlerts = state.alerts.filter((a) => a.studentId === student.id);
    const latestTest = state.results.find((r) => r.batchId === student.batchId && r.published);

    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow={`Parent Portal · ${student.fullName} (Class ${student.classLevel})`}
          title={`Hello, ${student.parentName}`}
          description="Ward's live timetable, extra classes, daily attendance with arrival times, tuition fees, and leave requests."
          actions={
            <Button onClick={() => navigate('/tms/notices')}>
              <span>Apply Leave</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          }
        />

        {/* Summary Strip */}
        <div className="grid sm:grid-cols-3 gap-5">
          <Card className="p-6 cursor-pointer card-tactile" onClick={() => navigate('/tms/attendance')}>
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Attendance</div>
            <div className="font-display text-[26px] font-medium text-foreground mt-2 tabular-nums">
              {myAttPct}% · <span className="capitalize text-[19px]">{myToday?.status || 'Pending'}</span>
            </div>
            <div className="text-[12.5px] text-muted-foreground mt-1">
              {myToday?.arrivalTime ? `Today arrived ${myToday.arrivalTime}` : 'No arrival logged today'}
            </div>
          </Card>

          <Card className="p-6 cursor-pointer card-tactile" onClick={() => navigate('/tms/fees')}>
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Tuition Fees</div>
            <div className="font-display text-[26px] font-medium text-foreground mt-2 tabular-nums">
              {student.feeStatus === 'paid' ? 'Paid' : `${formatINR(feeBal)} Due`}
            </div>
            <div className="text-[12.5px] text-muted-foreground mt-1">
              {student.feeStatus === 'paid' ? `Receipt ${student.receiptNo || ''}` : `Due by ${student.feeDueDate}`}
            </div>
          </Card>

          <Card className="p-6 cursor-pointer card-tactile" onClick={() => navigate('/tms/academics')}>
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Latest Test Result</div>
            <div className="font-display text-[26px] font-medium text-foreground mt-2 tabular-nums">
              {latestTest ? `${latestTest.marks[student.id] ?? 0} / ${latestTest.maxMarks}` : '—'}
            </div>
            <div className="text-[12.5px] text-muted-foreground mt-1 truncate">{latestTest?.testTitle || 'No test yet'}</div>
          </Card>
        </div>

        {/* Interactive 5-Date Ward CLASSES Box */}
        <ClassesDateBox timetable={state.timetable} student={student} onViewAll={() => navigate('/tms/timetable')} />

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Attendance Log for Parent */}
          <Card>
            <CardHeader className="px-6 py-4">
              <CardTitle>Recent Attendance Log</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/attendance')}>
                Full History <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myHistory.slice(0, 5).map((h) => (
                <div key={h.date} className="px-6 py-3.5 flex items-center justify-between gap-3 text-[13.5px]">
                  <span className="tabular-nums font-medium">{h.date}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12.5px] text-muted-foreground tabular-nums">{h.arrivalTime || '—'}</span>
                    <Badge tone={h.status === 'absent' ? 'danger' : h.status === 'late' ? 'warning' : h.status === 'leave' ? 'info' : 'success'}>
                      {h.status.charAt(0).toUpperCase() + h.status.slice(1)}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Parent Alerts (In-App + WhatsApp) */}
          <Card>
            <CardHeader className="px-6 py-4">
              <CardTitle>Alerts &amp; Fee Messages (App + WhatsApp)</CardTitle>
              <span className="text-[12px] text-muted-foreground tabular-nums">{myAlerts.length}</span>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myAlerts.length === 0 ? (
                <div className="px-6 py-8 text-center text-sm text-muted-foreground">No alerts yet.</div>
              ) : (
                myAlerts.slice(0, 4).map((a) => (
                  <div key={a.id} className="px-6 py-4 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge tone={a.type === 'absence' ? 'danger' : a.type === 'fee' ? 'gold' : a.type === 'schedule' ? 'info' : 'navy'}>
                        {a.type}
                      </Badge>
                      <span className="text-[11.5px] text-muted-foreground tabular-nums">{a.sentAt}</span>
                    </div>
                    <p className="text-[13px] text-foreground leading-relaxed">{a.message}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. ADMIN / TEACHER HOME — Clean Overview + Quick Extra Class & Attendance
  // =========================================================================
  const presentToday = state.attendance.filter(
    (a) => a.date === TMS_TODAY && (a.status === 'present' || a.status === 'late')
  ).length;
  const feesCollected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const unpaid = state.students.filter((s) => s.feeStatus !== 'paid');

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Classes 11 & 12 · ${state.students.length} students · Saturday, 26 Dec`}
        title={role === 'admin' ? 'Academy Overview' : 'Teacher Overview'}
        description="Daily attendance, extra class scheduling, absentee notices, and pending tuition reminders."
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/tms/timetable')}>
              <CalendarClock className="h-4 w-4" /> Extra Class / Timetable
            </Button>
            <Button onClick={() => navigate('/tms/attendance')}>
              <span>Mark Attendance</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </>
        }
      />

      {/* 4 Minimal Architectural Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/students')}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Total Students</div>
          <div className="font-display text-[32px] font-medium text-foreground mt-2.5 tabular-nums leading-none">{state.students.length}</div>
        </Card>
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/attendance')}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Present Today</div>
          <div className="font-display text-[32px] font-medium text-verdigris mt-2.5 tabular-nums leading-none">{presentToday}</div>
        </Card>
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/attendance')}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Absent Today</div>
          <div className="font-display text-[32px] font-medium text-oxide mt-2.5 tabular-nums leading-none">{dayAbsentees.length}</div>
        </Card>
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/fees')}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Fees Received</div>
          <div className="font-display text-[32px] font-medium text-foreground mt-2.5 tabular-nums leading-none">{formatINR(feesCollected)}</div>
        </Card>
      </div>

      {/* Block 1: Absentees */}
      <Card>
        <CardHeader className="px-6 py-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-oxide" />
            <CardTitle>Absentees ({dayAbsentees.length})</CardTitle>
          </div>
          <div className="flex items-center gap-2.5">
            <Select className="h-8 w-36 text-[12.5px]" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
              {TMS_CALENDAR_DAYS.map((d) => (
                <option key={d.date} value={d.date}>{d.label}, {d.day} Dec</option>
              ))}
            </Select>
            {dayAbsentees.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => shareAbsenteesWithParents(selectedDate, dayAbsentees.map((x) => x.stu.id))}
              >
                <Send className="h-3.5 w-3.5" /> Notify All Parents
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {dayAbsentees.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-verdigris">Everyone is present on this date.</div>
          ) : (
            dayAbsentees.map(({ entry, stu }) => {
              const b = state.batches.find((x) => x.id === stu.batchId);
              return (
                <div key={stu.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-foreground">{stu.fullName}</div>
                    <div className="text-[12.5px] text-muted-foreground">{b?.code} · Parent: {stu.parentName}</div>
                  </div>
                  {entry.sharedWithParent ? (
                    <Badge tone="success">Sent</Badge>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => shareAbsenteesWithParents(selectedDate, [stu.id])}>
                      Notify Parent
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Block 2: Pending Fees Summary */}
      <Card>
        <CardHeader className="px-6 py-4">
          <CardTitle>Pending Fees (Notify Parents)</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/tms/fees')}>
            View all ({unpaid.length}) <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-border bg-surface-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="py-3 px-6">Student</th>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4 text-right">Due</th>
                <th className="py-3 px-6 text-right">Parent Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {unpaid.slice(0, 5).map((s) => {
                const b = state.batches.find((x) => x.id === s.batchId);
                return (
                  <tr key={s.id} className="hover:bg-surface-muted/35">
                    <td className="py-4 px-6">
                      <div className="font-medium text-foreground">{s.fullName}</div>
                      <div className="text-[12px] text-muted-foreground">{s.parentName}</div>
                    </td>
                    <td className="py-4 px-4 text-muted-foreground">{b?.code}</td>
                    <td className="py-4 px-4 text-right font-semibold tabular-nums">
                      {formatINR(Math.max(0, s.monthlyFee - s.feePaid))}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Button variant="outline" size="sm" onClick={() => sendFeeReminder(s.id)}>
                        App + WhatsApp
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
