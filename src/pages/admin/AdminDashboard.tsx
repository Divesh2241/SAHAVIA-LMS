import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Radio,
  Radar,
  UserCheck,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { LedgerTooltip } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort, formatINR, formatRelativeTime, getInvoiceBalance, TODAY_ISO } from '@/lib/utils';

export const AdminDashboard: React.FC = () => {
  const { state, getStudentAttendanceStats } = useApp();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const activeStudents = state.students.filter((s) => s.isActive);
    const todayRecs = state.attendanceRecords.filter((r) => r.date === TODAY_ISO);
    const todayPresent = todayRecs.filter((r) => r.status === 'present' || r.status === 'late').length;
    const todayPct = todayRecs.length ? Math.round((todayPresent / todayRecs.length) * 100) : 0;

    const decInvoices = state.feeInvoices.filter((i) => i.title.includes('December') || i.dueDate.startsWith('2026-12'));
    const decCollected = decInvoices.reduce((a, i) => a + i.paidAmount, 0);
    const totalOutstanding = state.feeInvoices.reduce((a, i) => a + getInvoiceBalance(i), 0);

    const pendingSubmissions = state.submissions.filter((s) => s.status === 'pending' || s.status === 'submitted').length;
    const liveNow = state.liveClasses.filter((l) => l.status === 'live').length;
    const pendingCorr = state.attendanceCorrections.filter((c) => c.status === 'pending').length;

    const lowAttStudents = activeStudents
      .map((s) => ({ student: s, stats: getStudentAttendanceStats(s.id) }))
      .filter((x) => x.stats.percent < 75)
      .sort((a, b) => a.stats.percent - b.stats.percent);

    return {
      totalStudents: activeStudents.length,
      activeTeachers: state.teachers.filter((t) => t.isActive).length,
      todayPresent,
      todayTotal: todayRecs.length,
      todayPct,
      decCollected,
      totalOutstanding,
      upcomingExams: state.exams.filter((e) => e.examDate >= TODAY_ISO || !e.isPublished).length,
      pendingSubmissions,
      liveNow,
      pendingCorr,
      lowAttStudents,
    };
  }, [state, getStudentAttendanceStats]);

  // Chart 1: Monthly Fee Collection (historical Jul-Oct + live Nov-Dec computed from state!)
  const feeTrend = useMemo(() => {
    const novCollected = state.feeInvoices
      .filter((i) => i.title.includes('November'))
      .reduce((a, i) => a + i.paidAmount, 0);
    const decCollected = state.feeInvoices
      .filter((i) => i.title.includes('December'))
      .reduce((a, i) => a + i.paidAmount, 0);
    const decDue = state.feeInvoices
      .filter((i) => i.title.includes('December'))
      .reduce((a, i) => a + getInvoiceBalance(i), 0);
    return [
      { month: 'Jul', collected: 418000, pending: 28000 },
      { month: 'Aug', collected: 432000, pending: 19000 },
      { month: 'Sep', collected: 426500, pending: 24500 },
      { month: 'Oct', collected: 441000, pending: 15000 },
      { month: 'Nov', collected: novCollected, pending: 12000 },
      { month: 'Dec', collected: decCollected, pending: decDue },
    ];
  }, [state.feeInvoices]);

  // Chart 2: Attendance Trend across last 8 dates (clean human readable labels!)
  const attTrend = useMemo(() => {
    const dates = Array.from(new Set(state.attendanceRecords.map((r) => r.date))).sort().slice(-8);
    return dates.map((d) => {
      const rows = state.attendanceRecords.filter((r) => r.date === d);
      const ok = rows.filter((r) => r.status === 'present' || r.status === 'late').length;
      const pct = rows.length ? Math.round((ok / rows.length) * 100) : 0;
      const dt = new Date(`${d}T00:00:00`);
      const label = dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      return { date: label, attendance: pct, absent: rows.filter((r) => r.status === 'absent').length };
    });
  }, [state.attendanceRecords]);

  // Chart 3: Subject-wise performance average
  const subjectPerf = useMemo(() => {
    const map: Record<string, { name: string; totalPct: number; count: number }> = {};
    state.examMarks.forEach((mk) => {
      const ex = state.exams.find((e) => e.id === mk.examId);
      if (!ex) return;
      const sub = state.subjects.find((s) => s.id === ex.subjectId);
      const key = sub?.name || ex.subjectId;
      if (!map[key]) map[key] = { name: key.replace(' Core', '').replace('Applied ', 'App. '), totalPct: 0, count: 0 };
      map[key].totalPct += (mk.marksObtained / ex.maxMarks) * 100;
      map[key].count++;
    });
    return Object.values(map)
      .map((x) => ({ subject: x.name, avg: Math.round(x.totalPct / x.count) }))
      .slice(0, 8);
  }, [state.examMarks, state.exams, state.subjects]);

  // Chart 4: Student Enrollment Growth
  const enrollmentTrend = [
    { quarter: 'Q1 FY25', students: 68 },
    { quarter: 'Q2 FY25', students: 82 },
    { quarter: 'Q3 FY25', students: 94 },
    { quarter: 'Q4 FY25', students: 103 },
    { quarter: 'Q1 FY26', students: 112 },
    { quarter: 'Current', students: metrics.totalStudents },
  ];

  // Chart 5: Batch-wise Academic Progress (syllabus + avg marks)
  const batchProgress = useMemo(() => {
    return state.batches.map((b) => {
      const sylChapters = state.syllabus.filter((c) => c.batchId === b.id);
      const allTopics = sylChapters.flatMap((c) => c.topics);
      const doneTopics = allTopics.filter((t) => t.completed).length;
      const syllabusPct = allTopics.length ? Math.round((doneTopics / allTopics.length) * 100) : 72;

      const bExams = state.exams.filter((e) => e.batchId === b.id && e.isPublished);
      const bMarks = state.examMarks.filter((m) => bExams.some((e) => e.id === m.examId));
      let avgScore = 0;
      if (bMarks.length) {
        const sumPct = bMarks.reduce((a, m) => {
          const ex = bExams.find((e) => e.id === m.examId);
          return a + (ex ? (m.marksObtained / ex.maxMarks) * 100 : 0);
        }, 0);
        avgScore = Math.round(sumPct / bMarks.length);
      }
      const studentCount = state.students.filter((s) => s.batchId === b.id && s.isActive).length;
      return { id: b.id, name: b.name, code: b.code, syllabusPct, avgScore, studentCount, room: b.room };
    });
  }, [state.batches, state.syllabus, state.exams, state.examMarks, state.students]);

  const barColors = ['#1E2640', '#2E3A5E', '#DC9750', '#8C4A3A', '#2B6E57', '#4D5C82', '#BF7C36', '#A35A48'];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Director Executive Overview · Sector 7, Karnal"
        title="Academy Operations & Performance"
        description="Unified campus pulse across enrollment, intelligent attendance, fee collection, examinations, and faculty activity."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/admin/reports')}>
              Export Reports
            </Button>
            <Button size="sm" onClick={() => navigate('/admin/insights')}>
              <Radar className="h-3.5 w-3.5" /> Academic Radar
            </Button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Total Enrolled Students"
          value={metrics.totalStudents}
          hint="Across 6 batches (Classes 9–12)"
          trend="+7.1% YoY"
          trendTone="up"
          accent="navy"
          icon={<GraduationCap className="h-4 w-4" />}
          onClick={() => navigate('/admin/students')}
        />
        <StatCard
          label="Today's Attendance"
          value={`${metrics.todayPct}%`}
          hint={`${metrics.todayPresent} / ${metrics.todayTotal} students marked present`}
          trend={metrics.todayPct >= 90 ? 'Healthy' : 'Monitor'}
          trendTone={metrics.todayPct >= 90 ? 'up' : 'down'}
          accent="success"
          icon={<UserCheck className="h-4 w-4" />}
          onClick={() => navigate('/admin/attendance')}
        />
        <StatCard
          label="December Collection"
          value={formatINR(metrics.decCollected)}
          hint="Demo tuition receipts logged"
          trend="Live ledger"
          trendTone="up"
          accent="gold"
          icon={<CreditCard className="h-4 w-4" />}
          onClick={() => navigate('/admin/fees')}
        />
        <StatCard
          label="Outstanding Fees"
          value={formatINR(metrics.totalOutstanding)}
          hint="Pending, partial & overdue dues"
          trend={`${state.feeInvoices.filter((i) => i.status === 'overdue').length} overdue`}
          trendTone="down"
          accent="burgundy"
          icon={<AlertTriangle className="h-4 w-4" />}
          onClick={() => navigate('/admin/fees')}
        />
      </div>

      {/* Secondary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Active Faculty"
          value={metrics.activeTeachers}
          hint="Avg rating 4.7 / 5.0"
          icon={<Users className="h-4 w-4" />}
          onClick={() => navigate('/admin/teachers')}
        />
        <StatCard
          label="Upcoming / Draft Exams"
          value={metrics.upcomingExams}
          hint="Click to manage schedules"
          icon={<CalendarClock className="h-4 w-4" />}
          onClick={() => navigate('/admin/academics')}
        />
        <StatCard
          label="Pending Assignments"
          value={metrics.pendingSubmissions}
          hint="Awaiting submit or grading"
          icon={<BookOpen className="h-4 w-4" />}
          onClick={() => navigate('/admin/academics')}
        />
        <StatCard
          label="Live Classes Active"
          value={metrics.liveNow}
          hint={`${state.liveClasses.length} sessions scheduled today`}
          icon={<Radio className="h-4 w-4 text-red-600" />}
          onClick={() => navigate('/admin/live-classes')}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Monthly Fee Collection (INR)</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">Collected vs outstanding dues across Academic Year 2026</p>
            </div>
            <Badge tone="gold">Live Sync</Badge>
          </CardHeader>
          <CardContent className="h-[275px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeTrend} margin={{ top: 10, right: 12, left: 6, bottom: 4 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} dy={4} />
                <YAxis
                  width={52}
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  content={<LedgerTooltip format="inr" />}
                  cursor={{ fill: 'rgba(30, 36, 48, 0.045)', radius: 4 }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} iconType="square" iconSize={9} />
                <Bar dataKey="collected" name="Collected" fill="#1E2640" radius={[4, 4, 0, 0]} maxBarSize={36} />
                <Bar dataKey="pending" name="Pending" fill="#DC9750" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Campus Attendance Trend</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">Daily present + late % across last 8 teaching days</p>
            </div>
            <Badge tone="success">QR + Roster</Badge>
          </CardHeader>
          <CardContent className="h-[275px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attTrend} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                <defs>
                  <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B6E57" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2B6E57" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} dy={4} interval="preserveStartEnd" />
                <YAxis
                  width={42}
                  domain={[70, 100]}
                  ticks={[70, 80, 90, 100]}
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  content={<LedgerTooltip format="pct" />}
                  cursor={{ stroke: '#98A2B3', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Area type="monotone" dataKey="attendance" name="Attendance" stroke="#2B6E57" strokeWidth={2.2} fill="url(#attFill)" activeDot={{ r: 4, fill: '#2B6E57', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Subject-Wise Performance Average</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">Aggregated from published unit & mock tests</p>
            </div>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerf} layout="vertical" margin={{ top: 4, right: 18, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <YAxis dataKey="subject" type="category" width={108} tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }} axisLine={false} tickLine={false} />
                <Tooltip
                  content={<LedgerTooltip format="pct" />}
                  cursor={{ fill: 'rgba(30, 36, 48, 0.045)' }}
                />
                <Bar dataKey="avg" name="Avg Score" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {subjectPerf.map((_, i) => (
                    <Cell key={i} fill={barColors[i % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Student Enrollment Growth</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">Active registrations across Sectors 6–14 catchment</p>
            </div>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={enrollmentTrend} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                <defs>
                  <linearGradient id="enrFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC9750" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#DC9750" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} dy={4} />
                <YAxis width={38} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <Tooltip
                  content={<LedgerTooltip format="count" />}
                  cursor={{ stroke: '#98A2B3', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Area type="monotone" dataKey="students" name="Students" stroke="#DC9750" strokeWidth={2.2} fill="url(#enrFill)" activeDot={{ r: 4, fill: '#DC9750', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Batch Academic Progress + Attention Queue + Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Batch-Wise Academic Progress</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/batches')}>
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {batchProgress.map((b) => (
              <div key={b.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-foreground">{b.name}</span>
                    <span className="text-muted-foreground ml-1.5">· {b.studentCount} students · {b.room}</span>
                  </div>
                  <div className="tabular-nums font-medium text-navy dark:text-gold">
                    Avg {b.avgScore}% · Syl {b.syllabusPct}%
                  </div>
                </div>
                <ProgressBar value={b.syllabusPct} tone={b.syllabusPct >= 75 ? 'success' : 'navy'} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Needs Attention</CardTitle>
            <Badge tone={metrics.lowAttStudents.length > 0 ? 'danger' : 'success'}>
              {metrics.lowAttStudents.length + metrics.pendingCorr}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.pendingCorr > 0 && (
              <button
                onClick={() => navigate('/admin/attendance')}
                className="w-full text-left p-2.5 rounded-md border border-amber-200 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-800/50 hover:bg-amber-50 transition-colors"
              >
                <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                  {metrics.pendingCorr} Attendance Correction{metrics.pendingCorr > 1 ? 's' : ''}
                </div>
                <div className="text-[11px] text-amber-800/80 dark:text-amber-300/80">Awaiting Director review</div>
              </button>
            )}
            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Below 75% Attendance
              </div>
              {metrics.lowAttStudents.slice(0, 4).map(({ student, stats }) => (
                <div key={student.id} className="flex items-center justify-between gap-2 text-xs py-1 border-b border-border/60 last:border-0">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{student.fullName}</div>
                    <div className="text-[10px] text-muted-foreground">Roll #{student.rollNo}</div>
                  </div>
                  <Badge tone={stats.percent < 65 ? 'danger' : 'warning'}>{stats.percent}%</Badge>
                </div>
              ))}
              {metrics.lowAttStudents.length === 0 && (
                <div className="text-xs text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> All students above 75%.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity & Audit Log</CardTitle>
            <Badge tone="neutral">Latest {Math.min(6, state.auditLogs.length)}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="text-xs border-b border-border/60 pb-2.5 last:border-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground truncate">{log.actorName}</span>
                  <span className="text-[10px] text-muted-foreground shrink-0">{formatRelativeTime(log.createdAt)}</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{log.details}</p>
              </div>
            ))}
            <div className="text-[10px] text-muted-foreground pt-1">
              Date reference: {formatDateShort(TODAY_ISO)} · All entries are demo audit records.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
