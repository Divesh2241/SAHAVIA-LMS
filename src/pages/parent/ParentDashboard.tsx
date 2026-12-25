import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  FileText,
  MessageSquare,
  PlayCircle,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { AttendanceRing } from '@/components/shared/StudioPrimitives';
import { AttendanceBadge, FeeBadge, SubmissionBadge } from '@/components/shared/StatusBadge';
import { ReportCardModal } from '@/components/shared/ReportCardModal';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, formatINR, formatRelativeTime, formatTime12, getInvoiceBalance, TODAY_DOW, TODAY_ISO } from '@/lib/utils';

export const ParentDashboard: React.FC = () => {
  const { state, switchParentChild, getStudentAttendanceStats } = useApp();
  const navigate = useNavigate();
  const [reportOpen, setReportOpen] = useState(false);

  const parentId = state.session?.userId || 'par-gupta';
  const parent = state.parents.find((p) => p.id === parentId) || state.parents[0];
  const children = state.students.filter((s) => parent.childIds.includes(s.id));
  const activeChildId = state.session?.activeChildId && parent.childIds.includes(state.session.activeChildId)
    ? state.session.activeChildId
    : children[0]?.id;
  const child = children.find((c) => c.id === activeChildId) || children[0];

  if (!child) return null;

  const batch = state.batches.find((b) => b.id === child.batchId);
  const att = getStudentAttendanceStats(child.id);
  const todayRec = state.attendanceRecords.find((r) => r.studentId === child.id && r.date === TODAY_ISO);
  const todaySlots = state.timetable
    .filter((t) => t.batchId === child.batchId && t.dayOfWeek === TODAY_DOW)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const childInvoices = state.feeInvoices.filter((i) => i.studentId === child.id);
  const feeDue = childInvoices.reduce((a, i) => a + getInvoiceBalance(i), 0);

  const childSubs = state.submissions.filter((s) => s.studentId === child.id);
  const childNotifs = state.notifications.filter((n) => n.recipientRole === 'parent' && n.recipientId === parent.id).slice(0, 4);

  const childExams = state.exams
    .filter((e) => e.batchId === child.batchId && e.isPublished)
    .map((ex) => {
      const mk = state.examMarks.find((m) => m.examId === ex.id && m.studentId === child.id);
      return mk ? { ex, mk, pct: Math.round((mk.marksObtained / ex.maxMarks) * 100) } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const childRecs = state.recordedClasses.filter((r) => r.batchId === child.batchId);
  const recoveryRows = childRecs.slice(0, 3).map((rec) => {
    const p = state.recoveryProgress.find((x) => x.studentId === child.id && x.recordingId === rec.id);
    return { rec, p };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Parent Portal · Real-Time Ward Updates"
        title={`Welcome, ${parent.fullName}`}
        description="See attendance, marks growth, missed-class recovery, teacher remarks, and fees as they happen — no register hunting or office calls."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/parent/messages')}>
              <MessageSquare className="h-3.5 w-3.5" /> Message Teacher
            </Button>
            <Button size="sm" onClick={() => setReportOpen(true)}>
              <FileText className="h-3.5 w-3.5" /> Report Card
            </Button>
          </>
        }
      />

      {/* Multi-Child Switcher */}
      {children.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg bg-surface border border-border shadow-subtle">
          <span className="text-xs font-medium text-muted-foreground px-2 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> Linked Children:
          </span>
          {children.map((c) => {
            const b = state.batches.find((x) => x.id === c.batchId);
            const active = c.id === child.id;
            return (
              <button
                key={c.id}
                onClick={() => switchParentChild(c.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'bg-navy text-white dark:bg-gold dark:text-navy-950 shadow-subtle'
                    : 'bg-surface-muted text-foreground hover:bg-surface-muted/80'
                }`}
              >
                {c.fullName} ({b?.code})
              </button>
            );
          })}
        </div>
      )}

      {/* Ward Summary KPIs with Animated Attendance Ring */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => navigate('/parent/attendance')}
          className="rounded-lg border border-border bg-surface p-4 shadow-card card-tactile cursor-pointer flex items-center gap-3.5"
        >
          <AttendanceRing percent={att.percent} size={64} strokeWidth={8} />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Overall Attendance</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">{att.present + att.late} / {att.total} sessions</div>
            <div className="text-[11px] text-muted-foreground">Today: <strong className="capitalize">{todayRec?.status || 'Pending'}</strong></div>
          </div>
        </div>
        <StatCard
          label="Today's Status"
          value={todayRec ? todayRec.status.charAt(0).toUpperCase() + todayRec.status.slice(1) : 'Not marked'}
          hint={`${batch?.name} · Roll #${child.rollNo}`}
          accent={todayRec?.status === 'absent' ? 'danger' : 'success'}
          onClick={() => navigate('/parent/attendance')}
        />
        <StatCard
          label="Latest Marks"
          value={childExams[0] ? `${childExams[0].mk.marksObtained}/${childExams[0].ex.maxMarks}` : '—'}
          hint={childExams[0]?.ex.title || 'Awaiting results'}
          accent="gold"
          onClick={() => navigate('/parent/academics')}
        />
        <StatCard
          label="Fee Balance Due"
          value={formatINR(feeDue)}
          hint={feeDue === 0 ? 'No pending dues' : 'Tap to pay or view receipt'}
          accent={feeDue > 0 ? 'burgundy' : 'success'}
          onClick={() => navigate('/parent/fees')}
        />
      </div>

      {/* Live Alerts from Academy (Absence / Fee / Marks) */}
      {childNotifs.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-burgundy" />
              <CardTitle>Recent Parent Alerts (Simulated WhatsApp / SMS / In-App)</CardTitle>
            </div>
            <Badge tone="gold">{childNotifs.length} Recent</Badge>
          </CardHeader>
          <CardContent className="divide-y divide-border text-xs">
            {childNotifs.map((n) => (
              <div key={n.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{n.title}</span>
                    <Badge tone={n.category === 'attendance' ? 'danger' : n.category === 'fees' ? 'gold' : 'navy'}>{n.channel.toUpperCase()}</Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{formatRelativeTime(n.createdAt)}</span>
                </div>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{n.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Today's Classes */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Today's Class Status — {child.fullName}</CardTitle>
            {todayRec && <AttendanceBadge status={todayRec.status} />}
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {todaySlots.map((slot) => {
              const s = state.subjects.find((x) => x.id === slot.subjectId);
              const t = state.teachers.find((x) => x.id === slot.teacherId);
              return (
                <div key={slot.id} className="p-3 rounded-md border border-border flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{s?.name} ({t?.fullName})</div>
                    <div className="text-[11px] text-muted-foreground">{slot.topicHint} · {slot.room}</div>
                  </div>
                  <span className="font-semibold text-copper-700 dark:text-copper-300 tabular-nums shrink-0">{formatTime12(slot.startTime)}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Homework Status */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Homework & Assignment Status</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/parent/academics')}>
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {childSubs.slice(0, 4).map((sub) => {
              const asg = state.assignments.find((a) => a.id === sub.assignmentId);
              if (!asg) return null;
              return (
                <div key={sub.id} className="p-3 rounded-md border border-border space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{asg.title}</span>
                    <SubmissionBadge status={sub.status} />
                  </div>
                  <div className="text-[11px] text-muted-foreground flex justify-between">
                    <span>Due {formatDateShort(asg.dueDate)}</span>
                    {typeof sub.marksObtained === 'number' && <strong className="text-navy dark:text-gold">Marks: {sub.marksObtained}/{asg.maxMarks}</strong>}
                  </div>
                  {sub.feedback && <p className="text-[11px] text-emerald-800 dark:text-emerald-300">“{sub.feedback}”</p>}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Missed-Class Recovery Status */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2"><PlayCircle className="h-4 w-4 text-burgundy" /><CardTitle>Missed-Class Recovery Status</CardTitle></div>
            <Badge tone="navy">Catch Up Learning</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {recoveryRows.map(({ rec, p }) => (
              <div key={rec.id} className="p-3 rounded-md border border-border space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{rec.title}</span>
                  <Badge tone={p?.completed ? 'success' : p ? 'warning' : 'neutral'}>
                    {p?.completed ? 'Recovered' : p ? `In Progress (${p.watchPercent}%)` : 'Not Started'}
                  </Badge>
                </div>
                <ProgressBar value={p?.watchPercent || 0} tone={p?.completed ? 'success' : 'gold'} />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>{rec.chapterTitle}</span>
                  <span>Quiz: {p?.quizCompleted ? `Scored ${p.quizScore}%` : 'Pending'}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Fee Quick Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Fees & Receipts</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/parent/fees')}>Open Fees</Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {childInvoices.map((inv) => (
              <div key={inv.id} className="p-3 rounded-md border border-border flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">{inv.title}</div>
                  <div className="text-[11px] text-muted-foreground">Due {formatDateShort(inv.dueDate)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums">{formatINR(getInvoiceBalance(inv))}</span>
                  <FeeBadge status={inv.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <ReportCardModal open={reportOpen} onClose={() => setReportOpen(false)} studentId={child.id} />
    </div>
  );
};
