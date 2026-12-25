import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  QrCode,
  Radio,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatTime12, TODAY_DOW, TODAY_ISO } from '@/lib/utils';

export const TeacherDashboard: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();

  const teacherId = state.session?.userId || 't-1';
  const teacher = state.teachers.find((t) => t.id === teacherId) || state.teachers[0];

  const myBatches = state.batches.filter((b) => teacher.batchIds.includes(b.id));
  const myStudents = state.students.filter((s) => teacher.batchIds.includes(s.batchId) && s.isActive);
  const todaySlots = state.timetable
    .filter((s) => s.teacherId === teacher.id && s.dayOfWeek === TODAY_DOW)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const myAssignments = state.assignments.filter((a) => a.teacherId === teacher.id);
  const pendingEval = state.submissions.filter(
    (s) => myAssignments.some((a) => a.id === s.assignmentId) && s.status === 'submitted'
  ).length;
  const pendingQr = state.pendingQrScans.length;
  const myDraftExams = state.exams.filter((e) => e.teacherId === teacher.id && !e.isPublished);
  const mySyllabus = state.syllabus.filter((c) => teacher.subjectIds.includes(c.subjectId));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${teacher.department} Department · Faculty Workspace`}
        title={`Hello, ${teacher.fullName}`}
        description={`Today's classes, ${myBatches.length} active batches, intelligent QR attendance, homework review, and marks entry in one screen.`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/teacher/assignments')}>
              <BookOpen className="h-3.5 w-3.5" /> Assign Homework
            </Button>
            <Button size="sm" onClick={() => navigate('/teacher/attendance')}>
              <QrCode className="h-3.5 w-3.5" /> Mark Attendance
            </Button>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Assigned Batches" value={myBatches.length} hint={`${myStudents.length} active students`} accent="navy" />
        <StatCard label="Pending QR Scans" value={pendingQr} hint="Awaiting teacher verify" accent={pendingQr > 0 ? 'gold' : 'success'} onClick={() => navigate('/teacher/attendance')} />
        <StatCard label="Homework To Grade" value={pendingEval} hint="Submitted student work" accent="burgundy" onClick={() => navigate('/teacher/assignments')} />
        <StatCard label="Draft Exams" value={myDraftExams.length} hint="Ready for marks & publish" accent="navy" onClick={() => navigate('/teacher/exams')} />
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Today Classes Timeline */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Today's Classes Timeline (Saturday, 26 Dec)</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">{todaySlots.length} scheduled sessions</p>
            </div>
            <Badge tone="gold">Live Schedule</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {todaySlots.map((slot) => {
              const sub = state.subjects.find((s) => s.id === slot.subjectId);
              const batch = state.batches.find((b) => b.id === slot.batchId);
              const sess = state.attendanceSessions.find((x) => x.batchId === slot.batchId && x.subjectId === slot.subjectId && x.date === TODAY_ISO);
              return (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-lg border border-border bg-surface hover:border-navy/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="text-xs font-semibold text-copper-700 dark:text-copper-300 tabular-nums w-20 shrink-0 pt-0.5">
                      {formatTime12(slot.startTime)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-foreground">{batch?.name} · {sub?.name}</span>
                        {slot.isLiveEnabled && <Badge tone="danger" className="text-[9px]"><Radio className="h-2.5 w-2.5" /> {slot.meetingProvider}</Badge>}
                        {sess?.isLocked && <Badge tone="success" className="text-[9px]"><CheckCircle2 className="h-2.5 w-2.5" /> Locked</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">{slot.topicHint} · {slot.room}</div>
                    </div>
                  </div>
                  <Button size="sm" variant={sess?.isLocked ? 'outline' : 'primary'} onClick={() => navigate('/teacher/attendance')}>
                    <ClipboardCheck className="h-3.5 w-3.5" /> {sess?.isLocked ? 'View' : 'Attendance'}
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Right Column: Pending Tasks & Syllabus */}
        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Pending Tasks</CardTitle>
              <Badge tone="burgundy">Action Needed</Badge>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <button
                onClick={() => navigate('/teacher/attendance')}
                className="w-full p-3 rounded-md border border-border bg-surface-muted/40 hover:bg-surface-muted flex items-center justify-between text-left"
              >
                <div>
                  <div className="font-semibold">Verify {pendingQr} QR Attendance Scans</div>
                  <div className="text-[11px] text-muted-foreground">Class 12 Commerce · Room 301</div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
              <button
                onClick={() => navigate('/teacher/assignments')}
                className="w-full p-3 rounded-md border border-border bg-surface-muted/40 hover:bg-surface-muted flex items-center justify-between text-left"
              >
                <div>
                  <div className="font-semibold">Grade {pendingEval} Homework Submissions</div>
                  <div className="text-[11px] text-muted-foreground">Accountancy Practical Worksheet 3</div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
              {myDraftExams.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => navigate('/teacher/exams')}
                  className="w-full p-3 rounded-md border border-amber-200 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between text-left"
                >
                  <div>
                    <div className="font-semibold text-amber-900 dark:text-amber-200">Enter Marks: {ex.title}</div>
                    <div className="text-[11px] text-amber-800/80 dark:text-amber-300/80">Draft — unpublished</div>
                  </div>
                  <FileSpreadsheet className="h-4 w-4 text-amber-700" />
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Syllabus Progress</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/teacher/syllabus')}>Update</Button>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {mySyllabus.slice(0, 4).map((ch) => {
                const done = ch.topics.filter((t) => t.completed).length;
                const pct = ch.topics.length ? Math.round((done / ch.topics.length) * 100) : 0;
                return (
                  <div key={ch.id} className="space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium truncate">Ch {ch.chapterNo}: {ch.title}</span>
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
    </div>
  );
};
