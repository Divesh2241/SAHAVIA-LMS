import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CreditCard,
  FileText,
  PlayCircle,
  Radio,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { AttendanceRing } from '@/components/shared/StudioPrimitives';
import { FeeBadge, SubmissionBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, formatINR, formatTime12, getInvoiceBalance, TODAY_DOW } from '@/lib/utils';

export const StudentDashboard: React.FC = () => {
  const { state, getStudentAttendanceStats } = useApp();
  const navigate = useNavigate();

  const stuId = state.session?.userId || 'stu-12com-18';
  const student = state.students.find((s) => s.id === stuId) || state.students[0];
  const batch = state.batches.find((b) => b.id === student.batchId);
  const att = getStudentAttendanceStats(student.id);

  const todaySlots = state.timetable
    .filter((t) => t.batchId === student.batchId && t.dayOfWeek === TODAY_DOW)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const nextSlot = todaySlots[1] || todaySlots[0];
  const nextSub = nextSlot ? state.subjects.find((s) => s.id === nextSlot.subjectId) : null;
  const nextTeacher = nextSlot ? state.teachers.find((t) => t.id === nextSlot.teacherId) : null;

  const mySubmissions = state.submissions.filter((s) => s.studentId === student.id);
  const pendingDue = mySubmissions.filter((s) => s.status === 'pending').length;

  const myFeeDue = state.feeInvoices
    .filter((i) => i.studentId === student.id)
    .reduce((a, i) => a + getInvoiceBalance(i), 0);

  const myPublishedMarks = state.examMarks
    .filter((m) => m.studentId === student.id)
    .map((m) => {
      const ex = state.exams.find((e) => e.id === m.examId && e.isPublished);
      return ex ? { ex, m, pct: Math.round((m.marksObtained / ex.maxMarks) * 100) } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const catchUpRecs = state.recordedClasses.filter((r) => r.batchId === student.batchId);
  const incompleteRecovery = catchUpRecs.filter((r) => {
    const p = state.recoveryProgress.find((x) => x.studentId === student.id && x.recordingId === r.id);
    return !p?.completed;
  });

  const liveNow = state.liveClasses.find((l) => l.batchId === student.batchId && l.status === 'live');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${batch?.name || `Class ${student.classLevel}`} · Roll No ${student.rollNo}`}
        title={`Welcome, ${student.fullName}`}
        description="Your next class, attendance standing, pending homework, catch-up recordings, marks, and fees in one calm view."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/student/exams')}>
              <FileText className="h-3.5 w-3.5" /> Report Card
            </Button>
            <Button size="sm" onClick={() => navigate('/student/live-classes')}>
              <Radio className="h-3.5 w-3.5 text-red-400" /> {liveNow ? 'Join Live Class' : 'Live Classes'}
            </Button>
          </>
        }
      />

      {/* Next Class Hero */}
      {nextSlot && (
        <div className="rounded-xl bg-navy text-white p-5 sm:p-6 border-b-4 border-gold flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-elevated">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="danger" className="bg-red-700 border-red-500 text-white">
                {liveNow ? 'LIVE NOW' : 'NEXT CLASS'}
              </Badge>
              <span className="text-xs text-white/75 font-mono">
                {formatTime12(nextSlot.startTime)} – {formatTime12(nextSlot.endTime)} · {nextSlot.room}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">{nextSub?.name}</h2>
            <p className="text-xs sm:text-sm text-white/80">
              {nextSlot.topicHint} · Faculty: {nextTeacher?.fullName}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button variant="gold" onClick={() => navigate('/student/live-classes')}>
              <Radio className="h-4 w-4" /> Join Session
            </Button>
            <Button variant="outline" className="bg-white/10 border-white/25 text-white hover:bg-white/20" onClick={() => navigate('/student/attendance')}>
              QR Check-In
            </Button>
          </div>
        </div>
      )}

      {/* KPI Strip with Animated Attendance Gauge */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => navigate('/student/attendance')}
          className="rounded-lg border border-border bg-surface p-4 shadow-card card-tactile cursor-pointer flex items-center gap-3.5"
        >
          <AttendanceRing percent={att.percent} size={64} strokeWidth={8} />
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Attendance</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">{att.present + att.late} / {att.total} classes</div>
            <div className="text-[11px] text-muted-foreground">{att.percent >= 75 ? 'Standing healthy' : 'Below 75% warning'}</div>
          </div>
        </div>
        <StatCard
          label="Assignments Due"
          value={pendingDue}
          hint="Pending submission"
          accent={pendingDue > 0 ? 'gold' : 'success'}
          onClick={() => navigate('/student/assignments')}
        />
        <StatCard
          label="Latest Test Score"
          value={myPublishedMarks[0] ? `${myPublishedMarks[0].pct}%` : '—'}
          hint={myPublishedMarks[0]?.ex.title || 'No results yet'}
          accent="navy"
          onClick={() => navigate('/student/exams')}
        />
        <StatCard
          label="Fee Balance Due"
          value={formatINR(myFeeDue)}
          hint={myFeeDue === 0 ? 'All clear' : 'View installments'}
          accent={myFeeDue > 0 ? 'burgundy' : 'success'}
          onClick={() => navigate('/student/fees')}
        />
      </div>

      {/* Catch-Up Learning Recovery Prompt */}
      {incompleteRecovery.length > 0 && (
        <Card className="border-gold/60 bg-gold-50/60 dark:bg-gold/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <PlayCircle className="h-5 w-5 text-burgundy shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-foreground">Catch Up Learning — {incompleteRecovery.length} lecture(s) ready</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Watch missed class sample recordings, read attached PDF notes, and complete the revision quiz to update recovery status for your parents.
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/student/recordings')}>
            Open Catch Up <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Card>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Today's Timetable */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Today's Timetable</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/student/timetable')}>Full Week</Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {todaySlots.map((slot, idx) => {
              const s = state.subjects.find((x) => x.id === slot.subjectId);
              const t = state.teachers.find((x) => x.id === slot.teacherId);
              return (
                <div key={slot.id} className="p-3 rounded-md border border-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono font-semibold text-navy dark:text-gold w-20 shrink-0">{formatTime12(slot.startTime)}</span>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{s?.name} ({t?.fullName})</div>
                      <div className="text-[11px] text-muted-foreground truncate">{slot.topicHint} · {slot.room}</div>
                    </div>
                  </div>
                  <Badge tone={idx === 0 ? 'success' : idx === 1 ? 'danger' : 'info'}>
                    {idx === 0 ? 'Attended' : idx === 1 ? 'Next' : 'Upcoming'}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Assignments Due List */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-navy dark:text-gold" /><CardTitle>Assignments & Homework</CardTitle></div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/student/assignments')}>View All</Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {mySubmissions.slice(0, 4).map((sub) => {
              const asg = state.assignments.find((a) => a.id === sub.assignmentId);
              if (!asg) return null;
              return (
                <div key={sub.id} className="p-3 rounded-md border border-border flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{asg.title}</div>
                    <div className="text-[11px] text-muted-foreground">Due {formatDateShort(asg.dueDate)} · {asg.maxMarks} marks</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {typeof sub.marksObtained === 'number' && <Badge tone="navy">{sub.marksObtained}/{asg.maxMarks}</Badge>}
                    <SubmissionBadge status={sub.status} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Fee Status & Learning Progress */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-gold-600" /><CardTitle>Fee Status</CardTitle></div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/student/fees')}>Receipts</Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {state.feeInvoices.filter((i) => i.studentId === student.id).slice(0, 3).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between p-2.5 rounded-md border border-border">
                <div>
                  <div className="font-medium">{inv.title}</div>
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

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Syllabus Completion Progress</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/student/classes')}>My Classes</Button>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {state.syllabus.filter((c) => c.batchId === student.batchId).slice(0, 4).map((ch) => {
              const done = ch.topics.filter((t) => t.completed).length;
              const pct = ch.topics.length ? Math.round((done / ch.topics.length) * 100) : 0;
              return (
                <div key={ch.id} className="space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium truncate">{ch.title}</span>
                    <span className="tabular-nums text-muted-foreground shrink-0">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} tone={pct === 100 ? 'success' : 'navy'} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
