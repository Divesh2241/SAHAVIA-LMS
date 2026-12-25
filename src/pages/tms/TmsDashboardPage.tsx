import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, BookOpen, Calendar, Clock, Send } from 'lucide-react';
import { AttendanceRing } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_CALENDAR_DAYS, TMS_TODAY, TMS_TODAY_CLASSES } from '@/data/tmsSeed';
import { formatINR } from '@/lib/utils';

export const TmsDashboardPage: React.FC = () => {
  const { state, shareAbsenteesWithParents, sendFeeReminder } = useTms();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(TMS_TODAY);

  const role = state.activeRole;
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  // =========================================================================
  // 1. STUDENT HOME — ZERO FEE MESSAGES, SUPER CALM & CLEAN
  //    (Today's Classes · My Attendance · Homework Assigned · Notifications)
  // =========================================================================
  if (role === 'student') {
    const myClasses = TMS_TODAY_CLASSES.filter((c) => c.batchId === student.batchId);
    const myHistory = state.attendance.filter((a) => a.studentId === student.id);
    const myPresent = myHistory.filter((a) => a.status === 'present' || a.status === 'late').length;
    const myAttPct = myHistory.length ? Math.round((myPresent / myHistory.length) * 100) : 100;
    const myToday = myHistory.find((a) => a.date === TMS_TODAY);

    const myHw = state.homework.filter((h) => h.batchId === student.batchId);
    const myNotices = state.notices.filter((n) => n.audience === 'all' || n.audience === student.batchId);
    const latestTest = state.results.find((r) => r.batchId === student.batchId && r.published);

    return (
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-foreground">Hello, {student.fullName}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Class {student.classLevel} · Roll #{student.rollNo} · Saturday, 26 Dec
          </p>
        </div>

        {/* Row 1: Today's Class Schedule + Attendance Summary */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="px-6 py-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-600" />
                <CardTitle className="text-base font-display">Today&apos;s Classes</CardTitle>
              </div>
              <span className="text-xs text-muted-foreground">{myClasses.length} sessions</span>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myClasses.map((cls) => (
                <div key={cls.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[15px] text-foreground">{cls.subject}</div>
                    <div className="text-sm text-muted-foreground mt-0.5">
                      {cls.teacher} · {cls.room} · {cls.topic}
                    </div>
                  </div>
                  <span className="text-sm font-medium text-navy dark:text-gold shrink-0 tabular-nums">
                    {cls.time}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-6 py-4">
              <CardTitle className="text-base font-display">My Attendance</CardTitle>
            </CardHeader>
            <CardContent className="px-6 py-6 flex flex-col items-center text-center space-y-4">
              <AttendanceRing percent={myAttPct} size={108} strokeWidth={8} />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-foreground">
                  {myPresent} of {myHistory.length} classes attended
                </div>
                <div className="text-xs text-muted-foreground">
                  Today: <span className="capitalize font-medium text-foreground">{myToday?.status || 'Pending'}</span>
                  {myToday?.arrivalTime ? ` (${myToday.arrivalTime})` : ''}
                </div>
              </div>
              {latestTest && (
                <div className="w-full pt-4 border-t border-border flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Latest Mark</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {latestTest.marks[student.id] ?? '—'} / {latestTest.maxMarks}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Homework Assigned + Notifications (No fee notices here!) */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="px-6 py-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-navy dark:text-gold" />
                <CardTitle className="text-base font-display">Homework Assigned</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/academics')}>
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myHw.slice(0, 4).map((hw) => {
                const sub = state.submissions.find((s) => s.homeworkId === hw.id && s.studentId === student.id);
                return (
                  <div key={hw.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground truncate">{hw.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{hw.subject} · Due {hw.dueDate}</div>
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
                <Bell className="h-4 w-4 text-gold-600" />
                <CardTitle className="text-base font-display">Notifications</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/notices')}>
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {myNotices.slice(0, 4).map((n) => (
                <div key={n.id} className="px-6 py-4 space-y-1">
                  <div className="text-sm font-semibold text-foreground">{n.title}</div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. PARENT HOME — Attendance + Fees (App & WhatsApp) + Leave
  // =========================================================================
  if (role === 'parent') {
    const myToday = state.attendance.find((a) => a.studentId === student.id && a.date === TMS_TODAY);
    const feeBal = Math.max(0, student.monthlyFee - student.feePaid);
    const myAlerts = state.alerts.filter((a) => a.studentId === student.id);
    const latestTest = state.results.find((r) => r.batchId === student.batchId && r.published);

    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-foreground">Hello, {student.parentName}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Updates for {student.fullName} · Class {student.classLevel} (Roll #{student.rollNo})
            </p>
          </div>
          <Button onClick={() => navigate('/tms/notices')}>Apply Leave</Button>
        </div>

        {/* 3 Calm Summary Cards */}
        <div className="grid sm:grid-cols-3 gap-5">
          <Card className="p-6">
            <div className="text-xs text-muted-foreground font-medium">Today&apos;s Attendance</div>
            <div className="font-display text-2xl text-foreground mt-2 capitalize">
              {myToday?.status || 'Pending'}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {myToday?.arrivalTime ? `Arrived at ${myToday.arrivalTime}` : 'No arrival logged'}
            </div>
          </Card>

          <Card className="p-6 cursor-pointer card-tactile" onClick={() => navigate('/tms/fees')}>
            <div className="text-xs text-muted-foreground font-medium">Tuition Fees</div>
            <div className="font-display text-2xl text-foreground mt-2 tabular-nums">
              {student.feeStatus === 'paid' ? 'Paid' : `${formatINR(feeBal)} Due`}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {student.feeStatus === 'paid' ? `Receipt ${student.receiptNo || ''}` : `Due by ${student.feeDueDate}`}
            </div>
          </Card>

          <Card className="p-6 cursor-pointer card-tactile" onClick={() => navigate('/tms/academics')}>
            <div className="text-xs text-muted-foreground font-medium">Latest Test Result</div>
            <div className="font-display text-2xl text-foreground mt-2 tabular-nums">
              {latestTest ? `${latestTest.marks[student.id] ?? 0} / ${latestTest.maxMarks}` : '—'}
            </div>
            <div className="text-xs text-muted-foreground mt-1 truncate">{latestTest?.testTitle || 'No test yet'}</div>
          </Card>
        </div>

        {/* Parent Alerts (In-App + WhatsApp) */}
        <Card>
          <CardHeader className="px-6 py-4">
            <CardTitle className="text-base font-display">Alerts &amp; Fee Messages (App + WhatsApp)</CardTitle>
            <span className="text-xs text-muted-foreground">{myAlerts.length} messages</span>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-border">
            {myAlerts.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-muted-foreground">No alerts yet.</div>
            ) : (
              myAlerts.map((a) => (
                <div key={a.id} className="px-6 py-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Badge tone={a.type === 'absence' ? 'danger' : a.type === 'fee' ? 'gold' : 'navy'}>
                        {a.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">App + WhatsApp (Demo)</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{a.sentAt}</span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{a.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // =========================================================================
  // 3. ADMIN / TEACHER HOME — CALM, AIRY, ZERO HOCHPOCH
  //    (4 quiet stats · Today's Absentees · Pending Fees preview)
  // =========================================================================
  const dayAbsentees = useMemo(
    () =>
      state.attendance
        .filter((a) => a.date === selectedDate && a.status === 'absent')
        .map((a) => ({ entry: a, stu: state.students.find((s) => s.id === a.studentId)! }))
        .filter((x) => Boolean(x.stu)),
    [state.attendance, state.students, selectedDate]
  );

  const presentToday = state.attendance.filter(
    (a) => a.date === TMS_TODAY && (a.status === 'present' || a.status === 'late')
  ).length;
  const feesCollected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const unpaid = state.students.filter((s) => s.feeStatus !== 'paid');

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-foreground">
            {role === 'admin' ? 'Academy Overview' : 'Teacher Overview'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Classes 11 &amp; 12 · {state.students.length} students · Saturday, 26 Dec
          </p>
        </div>
        <Button onClick={() => navigate('/tms/attendance')}>Mark Attendance</Button>
      </div>

      {/* 4 Clean Quiet Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/students')}>
          <div className="text-xs text-muted-foreground">Total Students</div>
          <div className="font-display text-3xl text-foreground mt-2 tabular-nums">{state.students.length}</div>
        </Card>
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/attendance')}>
          <div className="text-xs text-muted-foreground">Present Today</div>
          <div className="font-display text-3xl text-verdigris mt-2 tabular-nums">{presentToday}</div>
        </Card>
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/attendance')}>
          <div className="text-xs text-muted-foreground">Absent Today</div>
          <div className="font-display text-3xl text-oxide mt-2 tabular-nums">{dayAbsentees.length}</div>
        </Card>
        <Card className="p-5 cursor-pointer card-tactile" onClick={() => navigate('/tms/fees')}>
          <div className="text-xs text-muted-foreground">Fees Received</div>
          <div className="font-display text-3xl text-foreground mt-2 tabular-nums">{formatINR(feesCollected)}</div>
        </Card>
      </div>

      {/* Block 1: Today's Absentees (Clean Calm List) */}
      <Card>
        <CardHeader className="px-6 py-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-oxide" />
            <CardTitle className="text-base font-display">Absentees ({dayAbsentees.length})</CardTitle>
          </div>
          <div className="flex items-center gap-2.5">
            <Select className="h-8 w-32 text-xs" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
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
                <div key={stu.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground">{stu.fullName}</div>
                    <div className="text-xs text-muted-foreground">{b?.code} · Parent: {stu.parentName}</div>
                  </div>
                  {entry.sharedWithParent ? (
                    <Badge tone="success">Sent</Badge>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => shareAbsenteesWithParents(selectedDate, [stu.id])}>
                      Notify Parent
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Block 2: Pending Fees Summary (Strictly sends reminders to Parents!) */}
      <Card>
        <CardHeader className="px-6 py-4">
          <CardTitle className="text-base font-display">Pending Fees (Notify Parents)</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/tms/fees')}>
            View all ({unpaid.length}) <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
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
                    <td className="py-3.5 px-6">
                      <div className="font-medium text-foreground">{s.fullName}</div>
                      <div className="text-xs text-muted-foreground">{s.parentName}</div>
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">{b?.code}</td>
                    <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                      {formatINR(Math.max(0, s.monthlyFee - s.feePaid))}
                    </td>
                    <td className="py-3.5 px-6 text-right">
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
