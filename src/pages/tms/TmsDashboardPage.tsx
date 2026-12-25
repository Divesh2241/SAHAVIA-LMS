import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Lock,
  Share2,
  Users,
  Video,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_CALENDAR_DAYS, TMS_TODAY } from '@/data/tmsSeed';
import { cn, formatINR } from '@/lib/utils';

export const TmsDashboardPage: React.FC = () => {
  const { state, shareAbsenteesWithParents, recordFeePayment } = useTms();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(TMS_TODAY);

  const role = state.activeRole;
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const dayAbsentees = useMemo(() => {
    const absEntries = state.attendance.filter((a) => a.date === selectedDate && a.status === 'absent');
    return absEntries
      .map((a) => ({ entry: a, stu: state.students.find((s) => s.id === a.studentId)! }))
      .filter((x) => Boolean(x.stu));
  }, [state.attendance, state.students, selectedDate]);

  const todayPresentCount = state.attendance.filter(
    (a) => a.date === TMS_TODAY && (a.status === 'present' || a.status === 'late')
  ).length;
  const feesExpected = state.students.reduce((a, s) => a + s.monthlyFee, 0);
  const feesCollected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const feesPending = Math.max(0, feesExpected - feesCollected);
  const unpaidStudents = state.students.filter((s) => s.feeStatus !== 'paid');
  const pendingLeaves = state.leaves.filter((l) => l.status === 'pending').length;

  // ---------- STUDENT PORTAL (SUPER SIMPLE, LEAVE LOCKED) ----------
  if (role === 'student') {
    const myToday = state.attendance.find((a) => a.studentId === student.id && a.date === TMS_TODAY);
    const myHw = state.homework.filter((h) => h.batchId === student.batchId);
    const myResults = state.results.filter((r) => r.batchId === student.batchId && r.published);
    const myMedia = state.media.filter((m) => m.batchId === student.batchId);
    const myNotices = state.notices.filter((n) => n.audience === 'all' || n.audience === student.batchId);

    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={`Class ${student.classLevel} · Roll #${student.rollNo} · Tuition Portal`}
          title={`Hi, ${student.fullName}`}
          description="Your notices, homework, marks, and missed-class recordings in one simple screen."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <StatCard
            label="Today's Status"
            value={myToday ? myToday.status.charAt(0).toUpperCase() + myToday.status.slice(1) : 'Pending'}
            hint={myToday?.arrivalTime ? `Arrived at ${myToday.arrivalTime}` : 'Marked by teacher/admin only'}
            accent={myToday?.status === 'absent' ? 'danger' : 'success'}
          />
          <StatCard label="Pending Homework" value={myHw.length} hint="Active assignments" accent="gold" onClick={() => navigate('/tms/academics')} />
          <StatCard
            label="Latest Marks"
            value={myResults[0] ? `${myResults[0].marks[student.id] ?? 0}/${myResults[0].maxMarks}` : '—'}
            hint={myResults[0]?.testTitle || 'No tests yet'}
            accent="navy"
            onClick={() => navigate('/tms/academics')}
          />
          <StatCard
            label="Leave Requests"
            value="Parent Only"
            hint="Only parents can apply"
            accent="burgundy"
            onClick={() => navigate('/tms/notices')}
          />
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" />
          <span><strong>Attendance &amp; Leave Rule:</strong> Attendance is marked only by your Teacher/Admin. Leave applications can only be submitted from your Parent login.</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2"><Bell className="h-4 w-4 text-burgundy" /><CardTitle>Admin &amp; Teacher Notices</CardTitle></div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/notices')}>All <ArrowRight className="h-3.5 w-3.5" /></Button>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {myNotices.slice(0, 3).map((n) => (
                <div key={n.id} className="p-3 rounded-md border border-border space-y-1">
                  <div className="flex justify-between gap-2"><span className="font-semibold text-sm">{n.title}</span><Badge tone={n.authorRole === 'admin' ? 'navy' : 'gold'}>{n.authorRole}</Badge></div>
                  <p className="text-muted-foreground">{n.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2"><Video className="h-4 w-4 text-navy dark:text-gold" /><CardTitle>Live Video &amp; Missed-Class Notes</CardTitle></div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/tms/academics')}>Open <ArrowRight className="h-3.5 w-3.5" /></Button>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {myMedia.slice(0, 3).map((m) => (
                <div key={m.id} className="p-3 rounded-md border border-border flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{m.title}</div>
                    <div className="text-muted-foreground">{m.subject} · {m.timingOrSize}</div>
                  </div>
                  <Badge tone={m.kind === 'live' ? 'danger' : m.kind === 'recording' ? 'gold' : 'info'}>{m.kind}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ---------- PARENT PORTAL ----------
  if (role === 'parent') {
    const myToday = state.attendance.find((a) => a.studentId === student.id && a.date === TMS_TODAY);
    const myAlerts = state.alerts.filter((a) => a.studentId === student.id).slice(0, 4);
    const feeBal = Math.max(0, student.monthlyFee - student.feePaid);
    const latestRes = state.results.find((r) => r.batchId === student.batchId && r.published);

    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={`Parent Portal · ${student.parentName}`}
          title={`Ward Overview: ${student.fullName}`}
          description="Exact arrival time, absence notices, homework, marks, fees, and leave application."
          actions={
            <Button size="sm" onClick={() => navigate('/tms/notices')}>
              Apply Leave
            </Button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <StatCard
            label="Today Attendance"
            value={myToday ? myToday.status.charAt(0).toUpperCase() + myToday.status.slice(1) : 'Pending'}
            hint={myToday?.arrivalTime ? `Reached at ${myToday.arrivalTime}` : 'No arrival logged'}
            accent={myToday?.status === 'absent' ? 'danger' : 'success'}
          />
          <StatCard
            label="Fees Aayi / Status"
            value={student.feeStatus === 'paid' ? 'Paid' : formatINR(feeBal)}
            hint={student.feeStatus === 'paid' ? `Receipt ${student.receiptNo || ''}` : `Due ${student.feeDueDate}`}
            accent={student.feeStatus === 'paid' ? 'success' : 'danger'}
            onClick={() => navigate('/tms/fees')}
          />
          <StatCard
            label="Latest Test"
            value={latestRes ? `${latestRes.marks[student.id] ?? 0}/${latestRes.maxMarks}` : '—'}
            hint={latestRes?.testTitle || ''}
            accent="navy"
            onClick={() => navigate('/tms/academics')}
          />
          <StatCard
            label="Leave Requests"
            value={state.leaves.filter((l) => l.studentId === student.id).length}
            hint="Parent-only access"
            accent="gold"
            onClick={() => navigate('/tms/notices')}
          />
        </div>

        <Card>
          <CardHeader><CardTitle>Alerts from B.S. Academy (Simulated WhatsApp / SMS)</CardTitle></CardHeader>
          <CardContent className="divide-y divide-border text-xs">
            {myAlerts.length === 0 ? (
              <p className="text-muted-foreground py-4">No alerts yet.</p>
            ) : (
              myAlerts.map((a) => (
                <div key={a.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={a.type === 'absence' ? 'danger' : a.type === 'fee' ? 'gold' : 'navy'}>{a.type}</Badge>
                    <span className="text-muted-foreground text-[11px]">{a.sentAt} · {a.channel}</span>
                  </div>
                  <p className="text-foreground leading-relaxed">{a.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------- ADMIN / TEACHER TUITION DASHBOARD ----------
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tuition Management Mode · Classes 11 & 12 · B.S. Academy, Karnal"
        title={role === 'admin' ? "Today's Tuition Overview" : 'Teacher Daily Board'}
        description="Track who arrived and when, spot today's absentees right on the calendar, share details with parents, and check who paid fees at a glance."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/tms/fees')}>
              <IndianRupee className="h-3.5 w-3.5" /> Fees Aayi Ledger
            </Button>
            <Button size="sm" onClick={() => navigate('/tms/attendance')}>
              <CalendarCheck className="h-3.5 w-3.5" /> Mark Attendance
            </Button>
          </>
        }
      />

      {/* Core 4 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Total Students (11–12)"
          value={state.students.length}
          hint="4 batches × 25 students"
          accent="navy"
          icon={<Users className="h-4 w-4" />}
          onClick={() => navigate('/tms/students')}
        />
        <StatCard
          label="Present Today"
          value={`${todayPresentCount}/${state.students.length}`}
          hint={`${dayAbsentees.length} absent on ${selectedDate.slice(5)}`}
          accent="success"
          icon={<Clock className="h-4 w-4" />}
          onClick={() => navigate('/tms/attendance')}
        />
        <StatCard
          label="Fees Aayi (Dec)"
          value={formatINR(feesCollected)}
          hint={`${state.students.filter((s) => s.feeStatus === 'paid').length} paid in full`}
          accent="gold"
          icon={<CheckCircle2 className="h-4 w-4" />}
          onClick={() => navigate('/tms/fees')}
        />
        <StatCard
          label="Fees Pending"
          value={formatINR(feesPending)}
          hint={`${unpaidStudents.length} students pending / overdue`}
          accent="danger"
          icon={<AlertTriangle className="h-4 w-4" />}
          onClick={() => navigate('/tms/fees')}
        />
      </div>

      {/* TOP ABSENTEE CALENDAR + SHARE WITH PARENTS */}
      <Card className="border-red-200 dark:border-red-900/60 overflow-hidden">
        <div className="px-5 py-3.5 bg-red-50/70 dark:bg-red-950/25 border-b border-red-200/80 dark:border-red-900/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 text-oxide shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Absentee Calendar — {dayAbsentees.length} Absent Student{dayAbsentees.length === 1 ? '' : 's'} ({selectedDate})
              </h3>
              <p className="text-xs text-muted-foreground">Tap any date below to inspect absentees and share directly with parents</p>
            </div>
          </div>
          {dayAbsentees.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => shareAbsenteesWithParents(selectedDate, dayAbsentees.map((x) => x.stu.id))}
            >
              <Share2 className="h-3.5 w-3.5" /> Share All ({dayAbsentees.length}) with Parents
            </Button>
          )}
        </div>

        <CardContent className="space-y-4">
          {/* Date Calendar Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {TMS_CALENDAR_DAYS.map((d) => {
              const absCount = state.attendance.filter((a) => a.date === d.date && a.status === 'absent').length;
              const active = d.date === selectedDate;
              return (
                <button
                  key={d.date}
                  onClick={() => setSelectedDate(d.date)}
                  className={cn(
                    'p-2.5 rounded-md border text-center transition-colors',
                    active
                      ? 'bg-navy text-white border-navy dark:bg-gold dark:text-navy-950'
                      : 'bg-surface border-border hover:bg-surface-muted'
                  )}
                >
                  <div className={cn('text-[11px] font-medium', active ? 'text-white/80 dark:text-navy-950/70' : 'text-muted-foreground')}>
                    {d.label}
                  </div>
                  <div className="font-display text-lg font-bold leading-tight">{d.day} Dec</div>
                  <div className={cn(
                    'mt-1 text-[10px] font-semibold rounded px-1.5 py-0.5 inline-block',
                    active ? 'bg-white/20 text-white dark:bg-black/15 dark:text-navy-950' : absCount > 0 ? 'bg-red-50 text-oxide' : 'bg-emerald-50 text-verdigris'
                  )}>
                    {absCount} Absent
                  </div>
                </button>
              );
            })}
          </div>

          {/* Absentee Pills */}
          {dayAbsentees.length === 0 ? (
            <div className="text-xs text-verdigris font-medium py-2">100% attendance on this date!</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {dayAbsentees.map(({ entry, stu }) => {
                const b = state.batches.find((x) => x.id === stu.batchId);
                return (
                  <div key={stu.id} className="p-3 rounded-md border border-border bg-surface flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground truncate">{stu.fullName}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{b?.code} · #{stu.rollNo} · {stu.parentName}</div>
                    </div>
                    {entry.sharedWithParent ? (
                      <Badge tone="success">Shared</Badge>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => shareAbsenteesWithParents(selectedDate, [stu.id])}>
                        <Share2 className="h-3 w-3" /> Share
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* QUICK SEPARATE FEES AAYI TABLE + PENDING LEAVES */}
      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader>
            <div>
              <CardTitle>Quick Fees Aayi / Pending Column</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">No more chasing — see who paid vs pending at one glance</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/tms/fees')}>
              Full Ledger <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] font-semibold uppercase text-muted-foreground">
                  <th className="py-2.5 px-4">Student</th>
                  <th className="py-2.5 px-4">Batch</th>
                  <th className="py-2.5 px-4 text-right">Due Amount</th>
                  <th className="py-2.5 px-4">Fees Aayi?</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {unpaidStudents.slice(0, 6).map((s) => {
                  const b = state.batches.find((x) => x.id === s.batchId);
                  const bal = Math.max(0, s.monthlyFee - s.feePaid);
                  return (
                    <tr key={s.id} className="hover:bg-surface-muted/40">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold">{s.fullName}</div>
                        <div className="text-[11px] text-muted-foreground">{s.parentPhone}</div>
                      </td>
                      <td className="py-2.5 px-4"><Badge tone="navy">{b?.code}</Badge></td>
                      <td className="py-2.5 px-4 text-right font-semibold tabular-nums">{formatINR(bal)}</td>
                      <td className="py-2.5 px-4">
                        <Badge tone={s.feeStatus === 'overdue' ? 'danger' : s.feeStatus === 'partial' ? 'warning' : 'info'}>
                          {s.feeStatus === 'overdue' ? 'Overdue' : s.feeStatus === 'partial' ? 'Partial' : 'Pending'}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <Button size="sm" variant="outline" onClick={() => recordFeePayment(s.id, bal, 'Cash')}>
                          Mark Paid
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Pending Leaves &amp; Quick Links</CardTitle>
            <Badge tone={pendingLeaves > 0 ? 'warning' : 'success'}>{pendingLeaves}</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <button
              onClick={() => navigate('/tms/notices')}
              className="w-full p-3 rounded-md border border-border hover:bg-surface-muted flex items-center justify-between text-left"
            >
              <div>
                <div className="font-semibold">Parent Leave Applications</div>
                <div className="text-muted-foreground">{pendingLeaves} pending review</div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              onClick={() => navigate('/tms/academics')}
              className="w-full p-3 rounded-md border border-border hover:bg-surface-muted flex items-center justify-between text-left"
            >
              <div>
                <div className="font-semibold">Homework, Marks &amp; Results</div>
                <div className="text-muted-foreground">{state.homework.length} active HW · {state.results.length} tests</div>
              </div>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              onClick={() => navigate('/tms/academics')}
              className="w-full p-3 rounded-md border border-border hover:bg-surface-muted flex items-center justify-between text-left"
            >
              <div>
                <div className="font-semibold">Missed Class Video &amp; Notes</div>
                <div className="text-muted-foreground">{state.media.length} resources uploaded</div>
              </div>
              <Video className="h-4 w-4 text-muted-foreground" />
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
