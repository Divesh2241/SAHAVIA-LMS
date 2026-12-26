import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BellRing,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Download,
  FileBarChart2,
  IndianRupee,
  LayoutGrid,
  Lock,
  Megaphone,
  Menu,
  Play,
  Share2,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { InstallAppModal } from '@/components/shared/InstallAppModal';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useTms } from '@/store/TmsContext';
import {
  getSlotsForStudentOnDate,
  getVisibleNoticesForRole,
  TMS_CALENDAR_DAYS,
  TMS_TODAY,
  TMS_UPCOMING_DAYS,
  TmsAttendanceStatus,
  TmsRole,
} from '@/data/tmsSeed';
import { cn, computeGrade, formatINR } from '@/lib/utils';
import { toast } from 'sonner';

type Screen =
  | 'dashboard'
  | 'classes'
  | 'attendance'
  | 'absentees'
  | 'fees'
  | 'homework'
  | 'results'
  | 'videos'
  | 'extra'
  | 'students'
  | 'alerts'
  | 'leave'
  | 'notices';

interface QuickAction {
  id: Screen | 'install';
  label: string;
  icon: React.FC<{ className?: string }>;
  meta?: string | number;
  highlight?: boolean;
}

/** Refined hairline SVG monogram for Sahavia luxury card */
const LuxMonogram: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-[#E2A27A]/90" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.2" />
    <path d="M8 16L16 8M16 8H10M16 8V14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TmsMobileApp: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const {
    state,
    setRole,
    markAttendance,
    shareAbsenteesWithParents,
    recordFeePayment,
    sendFeeReminder,
    submitHomework,
    submitParentLeave,
    reviewLeave,
    addTimetableSlot,
  } = useTms();
  const { canNativeInstall, promptInstall } = usePwaInstall();

  const [screen, setScreen] = useState<Screen>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [attDate, setAttDate] = useState(TMS_TODAY);
  const [classDate, setClassDate] = useState(TMS_TODAY);
  const [batchFilter, setBatchFilter] = useState('batch-12-com');
  const [leaveReason, setLeaveReason] = useState('');

  // Quick Extra Class form
  const [exScope, setExScope] = useState<'batch' | 'individual'>('batch');
  const [exBatch, setExBatch] = useState('batch-12-com');
  const [exStudentId, setExStudentId] = useState('tms-stu-18');
  const [exSubject, setExSubject] = useState('Accountancy Doubt Lab');
  const [exDate, setExDate] = useState(TMS_TODAY);
  const [exStart, setExStart] = useState('05:00 PM');
  const [exEnd, setExEnd] = useState('06:00 PM');

  const role = state.activeRole;
  const isStaff = role === 'admin' || role === 'teacher';
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const todaySlots = useMemo(
    () =>
      isStaff
        ? state.timetable
            .filter((s) => s.date === TMS_TODAY || (!s.date && s.dayOfWeek === 6))
            .slice(0, 8)
        : getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, TMS_TODAY),
    [state.timetable, isStaff, student.id, student.batchId]
  );

  const absentees = useMemo(
    () =>
      state.attendance
        .filter((a) => a.date === attDate && a.status === 'absent')
        .map((a) => ({ entry: a, stu: state.students.find((s) => s.id === a.studentId)! }))
        .filter((x) => Boolean(x.stu)),
    [state.attendance, state.students, attDate]
  );

  const presentToday = state.attendance.filter(
    (a) => a.date === TMS_TODAY && (a.status === 'present' || a.status === 'late')
  ).length;
  const feesCollected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const unpaidCount = state.students.filter((s) => s.feeStatus !== 'paid').length;
  const pendingLeaveCount = state.leaves.filter((l) => l.status === 'pending').length;

  const myHistory = state.attendance
    .filter((a) => a.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const myPresent = myHistory.filter((a) => a.status === 'present' || a.status === 'late').length;
  const myAttPct = myHistory.length ? Math.round((myPresent / myHistory.length) * 100) : 100;
  const myToday = myHistory.find((a) => a.date === TMS_TODAY);

  const myHw = state.homework.filter((h) => h.batchId === student.batchId);
  const myPendingHw = myHw.filter(
    (h) => !state.submissions.some((s) => s.homeworkId === h.id && s.studentId === student.id && s.submitted)
  ).length;
  const myNotices = getVisibleNoticesForRole(state.notices, role, student.batchId);
  const myAlerts = state.alerts.filter((a) => a.studentId === student.id);
  const myResults = state.results.filter((r) => r.batchId === student.batchId);
  const latestScore = myResults[0]?.marks[student.id];
  const latestScoreText = latestScore !== undefined ? `${latestScore}/${myResults[0].maxMarks}` : '—';

  const specialClasses = state.timetable
    .filter((sl) => {
      if (!sl.date || sl.kind === 'regular') return false;
      if (isStaff) return true;
      if (sl.targetScope === 'individual') return Boolean(sl.targetStudentIds?.includes(student.id));
      return sl.batchId === student.batchId;
    })
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  const feeBal = Math.max(0, student.monthlyFee - student.feePaid);
  const leadExtra = specialClasses[0];

  // Clean 6-item concierge grid (after the 2 hero bento tiles — crisp, airy, zero box clutter!)
  const quickActions: QuickAction[] = useMemo(() => {
    if (role === 'student') {
      return [
        { id: 'classes', label: 'Classes', icon: CalendarDays, meta: todaySlots.length },
        { id: 'results', label: 'Results', icon: FileBarChart2, meta: latestScoreText },
        { id: 'extra', label: 'Extra', icon: CalendarClock, meta: specialClasses.length, highlight: specialClasses.length > 0 },
        { id: 'videos', label: 'Videos', icon: Video, meta: state.media.filter((m) => m.batchId === student.batchId).length },
        { id: 'notices', label: 'Notices', icon: Megaphone, meta: myNotices.length },
        { id: 'leave', label: 'Leave', icon: Lock, meta: 'Parent' },
      ];
    }
    if (role === 'parent') {
      return [
        { id: 'classes', label: 'Classes', icon: CalendarDays, meta: todaySlots.length },
        { id: 'results', label: 'Results', icon: FileBarChart2, meta: latestScoreText },
        { id: 'homework', label: 'Homework', icon: BookOpen, meta: myHw.length },
        { id: 'alerts', label: 'Alerts', icon: BellRing, meta: myAlerts.length, highlight: myAlerts.length > 0 },
        { id: 'leave', label: 'Leave', icon: CalendarCheck, meta: 'Apply' },
        { id: 'notices', label: 'Notices', icon: Megaphone, meta: myNotices.length },
      ];
    }
    return [
      { id: 'classes', label: 'Timetable', icon: CalendarDays, meta: 'Mon–Sat' },
      { id: 'extra', label: 'Extra', icon: CalendarClock, meta: specialClasses.length, highlight: true },
      { id: 'fees', label: 'Fees', icon: IndianRupee, meta: `${unpaidCount} due` },
      { id: 'students', label: 'Roster', icon: Users, meta: state.students.length },
      { id: 'leave', label: 'Leaves', icon: CheckCircle2, meta: pendingLeaveCount },
      { id: 'notices', label: 'Notices', icon: Megaphone, meta: state.notices.length },
    ];
  }, [role, todaySlots.length, latestScoreText, specialClasses.length, state.media, student.batchId, myNotices.length, myHw.length, myAlerts.length, unpaidCount, state.students.length, pendingLeaveCount, state.notices.length]);

  const bottomTabs: { id: Screen; label: string; icon: React.FC<{ className?: string }> }[] =
    role === 'student'
      ? [
          { id: 'dashboard', label: 'Home', icon: LayoutGrid },
          { id: 'classes', label: 'Classes', icon: CalendarDays },
          { id: 'results', label: 'Marks', icon: FileBarChart2 },
          { id: 'notices', label: 'Notices', icon: Megaphone },
        ]
      : role === 'parent'
        ? [
            { id: 'dashboard', label: 'Home', icon: LayoutGrid },
            { id: 'classes', label: 'Classes', icon: CalendarDays },
            { id: 'fees', label: 'Fees', icon: IndianRupee },
            { id: 'alerts', label: 'Alerts', icon: BellRing },
          ]
        : [
            { id: 'dashboard', label: 'Home', icon: LayoutGrid },
            { id: 'attendance', label: 'Attend', icon: CalendarCheck },
            { id: 'fees', label: 'Fees', icon: IndianRupee },
            { id: 'extra', label: 'Extra', icon: CalendarClock },
          ];

  const screenTitle: Record<Screen, string> = {
    dashboard: 'B.S. Academy',
    classes: isStaff ? 'Timetable' : 'Schedule',
    attendance: 'Attendance',
    absentees: 'Absentees',
    fees: 'Tuition Fees',
    homework: 'Homework',
    results: 'Results',
    videos: 'Library & Video',
    extra: 'Extra Classes',
    students: 'Students',
    alerts: 'Parent Alerts',
    leave: 'Leave Desk',
    notices: 'Notices',
  };

  const roleSummary: Record<TmsRole, { name: string; sub: string; greeting: string }> = {
    admin: { name: 'Director', sub: 'Executive Admin · 100 Students', greeting: 'Good afternoon,' },
    teacher: { name: 'Ashish Rathi', sub: 'Senior Faculty · Classes 11–12', greeting: 'Welcome back,' },
    student: { name: student.fullName, sub: `Class ${student.classLevel} · Roll ${String(student.rollNo).padStart(2, '0')}`, greeting: 'Hello,' },
    parent: { name: student.parentName, sub: `Parent of ${student.fullName}`, greeting: 'Namaste,' },
  };

  const openAction = async (id: Screen | 'install') => {
    if (id === 'install') {
      if (canNativeInstall) {
        const res = await promptInstall();
        if (res === 'accepted') return;
      }
      setInstallOpen(true);
      return;
    }
    setScreen(id);
  };

  const notifBadge = role === 'parent' ? myAlerts.length : myNotices.length;

  return (
    <div className="relative flex flex-col h-full w-full bg-[#EFEAE0] text-[#141413] overflow-hidden select-none sm:select-auto">
      {/* Top Luxury Bar — seamlessly joins obsidian hero on Dashboard, crisp obsidian bar on inner screens */}
      <header className="px-4 pt-3.5 pb-3 bg-[#141413] text-white flex items-center justify-between gap-2 shrink-0 z-10">
        {screen === 'dashboard' ? (
          <button
            onClick={() => setDrawerOpen(true)}
            className="h-9 w-9 rounded-full bg-white/[0.07] border border-white/10 flex items-center justify-center text-white/90 hover:bg-white/[0.14] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-[17px] w-[17px]" />
          </button>
        ) : (
          <button
            onClick={() => setScreen('dashboard')}
            className="h-9 px-3 rounded-full bg-white/[0.08] border border-white/10 flex items-center gap-1.5 text-[12px] font-medium text-white hover:bg-white/[0.15] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0">
          {screen === 'dashboard' && (
            <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-5 w-5 rounded-full bg-white p-[1px] shrink-0" />
          )}
          <span className={cn(
            'truncate font-display',
            screen === 'dashboard'
              ? 'text-[11px] font-semibold uppercase tracking-[0.22em] text-white/85'
              : 'text-[15px] font-medium tracking-[-0.02em] text-white'
          )}>
            {screenTitle[screen]}
          </span>
        </div>

        <button
          onClick={() => setScreen(role === 'parent' ? 'alerts' : 'notices')}
          className="relative h-9 w-9 rounded-full bg-white/[0.07] border border-white/10 flex items-center justify-center text-white/90 hover:bg-white/[0.14] transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-[16px] w-[16px]" />
          {notifBadge > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#E2A27A] ring-2 ring-[#141413]" />
          )}
        </button>
      </header>
      <div className="copper-hairline shrink-0 opacity-75" />

      {/* Main Scrollable Viewport */}
      <div className="flex-1 overflow-y-auto mobile-scroll pb-24">
        {/* ======================== LUXURY DASHBOARD ======================== */}
        {screen === 'dashboard' && (
          <div className="space-y-5">
            {/* Atmospheric Obsidian Campus Pass Hero */}
            <div className="obsidian-pass px-4 pt-5 pb-6 rounded-b-[26px] text-white space-y-5">
              {/* Greeting + subtle role tap */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11.5px] text-white/55 tracking-[0.02em]">{roleSummary[role].greeting}</div>
                  <h1 className="font-display text-[25px] font-medium leading-[1.12] tracking-[-0.03em] text-white truncate mt-0.5">
                    {roleSummary[role].name}
                  </h1>
                  <div className="text-[11px] text-[#E2A27A]/90 font-medium tracking-[0.03em] mt-1 truncate">
                    {roleSummary[role].sub}
                  </div>
                </div>
                <button
                  onClick={() => openAction('install')}
                  className="shrink-0 h-8 px-3 rounded-full border border-[#E2A27A]/40 bg-[#C87143]/15 hover:bg-[#C87143]/30 text-[#F3CBAE] text-[10.5px] font-semibold tracking-[0.06em] uppercase inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="h-3 w-3" /> App
                </button>
              </div>

              {/* Single Signature Readout inside the Pass */}
              <div className="rounded-[16px] border border-white/10 bg-white/[0.04] backdrop-blur-sm p-4 space-y-3.5">
                {isStaff ? (
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/45">Campus Pulse · Today</div>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-display text-[32px] font-medium leading-none tracking-[-0.04em] tabular-nums">{presentToday}</span>
                        <span className="text-[13px] text-white/50 tabular-nums">/ {state.students.length} present</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white/45">Collected</div>
                      <div className="font-display text-[17px] font-medium text-[#E2A27A] tabular-nums mt-0.5">{formatINR(feesCollected)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/45">
                        {role === 'parent' ? "Ward's Attendance" : 'Attendance Standing'}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-[34px] font-medium leading-none tracking-[-0.04em] tabular-nums">{myAttPct}%</span>
                        <span className="text-[11.5px] text-emerald-300 capitalize">{myToday?.status || 'Pending'}</span>
                      </div>
                      <div className="text-[11px] text-white/50">
                        {myToday?.arrivalTime ? `Checked in at ${myToday.arrivalTime}` : `${myPresent} of ${myHistory.length} classes`}
                      </div>
                    </div>
                    <div className="h-14 w-14 rounded-full border border-[#E2A27A]/35 bg-[#C87143]/10 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] uppercase tracking-[0.12em] text-white/55">Score</span>
                      <span className="font-display text-[13px] font-semibold text-[#F3CBAE] tabular-nums">{latestScoreText}</span>
                    </div>
                  </div>
                )}

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[9.5px] uppercase tracking-[0.16em] text-white/40">
                  <span>Sector 7, Karnal · AY 26–27</span>
                  <LuxMonogram />
                </div>
              </div>
            </div>

            <div className="px-4 space-y-5">
              {/* Spotlight Extra Class Callout (only if applicable — immediately visible!) */}
              {!isStaff && leadExtra && (
                <button
                  onClick={() => setScreen('extra')}
                  className="w-full rounded-[14px] bg-[#181817] text-white p-3.5 border border-[#C87143]/40 flex items-center justify-between gap-3 text-left shadow-[0_10px_22px_-12px_rgba(20,20,19,0.55)]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#E2A27A]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C87143]" />
                      {leadExtra.targetScope === 'individual' ? 'Personal 1-on-1 Session' : leadExtra.kind === 'extra' ? 'Extra Class' : 'Schedule Update'}
                    </div>
                    <div className="font-display text-[14px] font-medium truncate">{leadExtra.subject}</div>
                    <div className="text-[11px] text-white/55 tabular-nums truncate">
                      {leadExtra.date} · {leadExtra.startTime} · {leadExtra.room}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#E2A27A] shrink-0" />
                </button>
              )}

              {/* Bento Primary Pair (2 tactile high-priority cards) */}
              <div className="grid grid-cols-2 gap-3">
                {isStaff ? (
                  <>
                    <button
                      onClick={() => setScreen('attendance')}
                      className="ivory-tile rounded-[16px] border border-[#E0D9CC] p-4 text-left flex flex-col justify-between min-h-[108px] active:scale-[0.98] transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-8 w-8 rounded-full bg-[#141413] text-white flex items-center justify-center">
                          <CalendarCheck className="h-4 w-4" />
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#8A8378]" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#7D766B] font-semibold">Attendance</div>
                        <div className="font-display text-[16px] font-semibold text-[#141413] mt-0.5">Mark Roster</div>
                      </div>
                    </button>

                    <button
                      onClick={() => setScreen('absentees')}
                      className="rounded-[16px] bg-gradient-to-br from-[#2B1D1A] to-[#1A1615] border border-[#C87143]/30 p-4 text-left text-white flex flex-col justify-between min-h-[108px] active:scale-[0.98] transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-8 w-8 rounded-full bg-[#A8322D]/30 text-[#F4B4B0] flex items-center justify-center">
                          <AlertTriangle className="h-4 w-4" />
                        </span>
                        <span className="font-display text-[22px] font-medium tabular-nums text-[#F4B4B0] leading-none">{absentees.length}</span>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.14em] text-white/50 font-semibold">Absent Today</div>
                        <div className="font-display text-[14.5px] font-medium text-white mt-0.5">Notify Parents</div>
                      </div>
                    </button>
                  </>
                ) : role === 'parent' ? (
                  <>
                    <button
                      onClick={() => setScreen('fees')}
                      className={cn(
                        'rounded-[16px] p-4 text-left flex flex-col justify-between min-h-[108px] active:scale-[0.98] transition-transform border',
                        feeBal > 0
                          ? 'bg-gradient-to-br from-[#26201C] to-[#161514] text-white border-[#C87143]/35'
                          : 'ivory-tile text-[#141413] border-[#C9DED3]'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className={cn('h-8 w-8 rounded-full flex items-center justify-center', feeBal > 0 ? 'bg-[#C87143]/25 text-[#E8AE8A]' : 'bg-[#EAF3EE] text-[#1F6A4A]')}>
                          <IndianRupee className="h-4 w-4" />
                        </span>
                        <ArrowUpRight className={cn('h-3.5 w-3.5', feeBal > 0 ? 'text-[#E2A27A]' : 'text-[#1F6A4A]')} />
                      </div>
                      <div>
                        <div className={cn('text-[10px] uppercase tracking-[0.14em] font-semibold', feeBal > 0 ? 'text-white/50' : 'text-[#1F6A4A]')}>
                          {feeBal > 0 ? 'Tuition Due' : 'Fees Clear'}
                        </div>
                        <div className="font-display text-[19px] font-medium tabular-nums mt-0.5">
                          {feeBal > 0 ? formatINR(feeBal) : 'Paid'}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setScreen('attendance')}
                      className="ivory-tile rounded-[16px] border border-[#E0D9CC] p-4 text-left flex flex-col justify-between min-h-[108px] active:scale-[0.98] transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-8 w-8 rounded-full bg-[#141413] text-white flex items-center justify-center">
                          <CalendarCheck className="h-4 w-4" />
                        </span>
                        <span className="font-display text-[19px] font-semibold tabular-nums text-[#1F6A4A] leading-none">{myAttPct}%</span>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#7D766B] font-semibold">Arrival Log</div>
                        <div className="font-display text-[14.5px] font-semibold text-[#141413] mt-0.5 truncate">
                          {myToday?.arrivalTime || 'View History'}
                        </div>
                      </div>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setScreen('homework')}
                      className="ivory-tile rounded-[16px] border border-[#E0D9CC] p-4 text-left flex flex-col justify-between min-h-[108px] active:scale-[0.98] transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-8 w-8 rounded-full bg-[#141413] text-white flex items-center justify-center">
                          <BookOpen className="h-4 w-4" />
                        </span>
                        <span className="font-display text-[20px] font-semibold tabular-nums text-[#C87143] leading-none">{myPendingHw}</span>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#7D766B] font-semibold">Homework</div>
                        <div className="font-display text-[14.5px] font-semibold text-[#141413] mt-0.5">
                          {myPendingHw > 0 ? 'Pending Tasks' : 'All Done'}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setScreen('classes')}
                      className="ivory-tile rounded-[16px] border border-[#E0D9CC] p-4 text-left flex flex-col justify-between min-h-[108px] active:scale-[0.98] transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-8 w-8 rounded-full bg-[#C87143] text-white flex items-center justify-center">
                          <CalendarDays className="h-4 w-4" />
                        </span>
                        <span className="font-display text-[20px] font-semibold tabular-nums text-[#141413] leading-none">{todaySlots.length}</span>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#7D766B] font-semibold">Schedule</div>
                        <div className="font-display text-[14.5px] font-semibold text-[#141413] mt-0.5">5-Day View</div>
                      </div>
                    </button>
                  </>
                )}
              </div>

              {/* Today's Schedule Carousel */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B655C]">Today&apos;s Classes</div>
                  <button onClick={() => setScreen('classes')} className="text-[11px] font-semibold text-[#B05C31] inline-flex items-center gap-0.5">
                    Full Week <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {todaySlots.length === 0 ? (
                  <div className="ivory-tile rounded-[14px] border border-[#E0D9CC] py-6 text-center text-[12.5px] text-[#7D766B]">
                    No classes scheduled today.
                  </div>
                ) : (
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {todaySlots.map((sl) => (
                      <button
                        key={sl.id}
                        onClick={() => setScreen('classes')}
                        className={cn(
                          'w-[196px] shrink-0 rounded-[14px] border p-3.5 text-left transition-colors',
                          sl.kind === 'extra'
                            ? 'bg-[#181817] text-white border-[#C87143]/40'
                            : 'ivory-tile text-[#141413] border-[#E0D9CC]'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn('text-[11px] font-semibold tabular-nums', sl.kind === 'extra' ? 'text-[#E2A27A]' : 'text-[#B05C31]')}>
                            {sl.startTime}
                          </span>
                          {sl.kind !== 'regular' && (
                            <span className={cn('h-1.5 w-1.5 rounded-full', sl.kind === 'extra' ? 'bg-[#E2A27A]' : 'bg-[#B05C31]')} />
                          )}
                        </div>
                        <div className="font-display text-[13.5px] font-semibold mt-1.5 truncate">{sl.subject}</div>
                        <div className={cn('text-[11px] mt-0.5 truncate', sl.kind === 'extra' ? 'text-white/55' : 'text-[#7D766B]')}>
                          {sl.teacher} · {sl.room}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Editorial Concierge Grid (6 serene minimalist tiles — zero peach pill clutter!) */}
              <section className="space-y-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B655C]">Explore</div>
                <div className="grid grid-cols-3 gap-2.5">
                  {quickActions.map((act) => {
                    const Icon = act.icon;
                    return (
                      <button
                        key={act.id}
                        onClick={() => openAction(act.id)}
                        className={cn(
                          'ivory-tile rounded-[14px] border py-3.5 px-2 flex flex-col items-center justify-center gap-2 transition-all active:scale-[0.97] relative',
                          act.highlight ? 'border-[#C87143]/45' : 'border-[#E0D9CC]'
                        )}
                      >
                        {act.highlight && <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-[#C87143]" />}
                        <span className="h-9 w-9 rounded-full bg-[#F2EDE4] border border-[#E6DFD3] flex items-center justify-center">
                          <Icon className={cn('h-[17px] w-[17px] stroke-[1.7]', act.highlight ? 'text-[#B05C31]' : 'text-[#141413]')} />
                        </span>
                        <div className="text-center leading-tight">
                          <div className="text-[11.5px] font-semibold text-[#141413]">{act.label}</div>
                          {act.meta !== undefined && (
                            <div className="text-[10px] text-[#8A8378] tabular-nums mt-0.5">{act.meta}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ======================== INNER SCREENS ======================== */}
        {screen !== 'dashboard' && (
          <div className="px-4 py-4 space-y-3">
            {screen === 'classes' && (
              <>
                <div className="grid grid-cols-5 gap-1.5">
                  {TMS_UPCOMING_DAYS.map((d) => {
                    const slotsD = getSlotsForStudentOnDate(state.timetable, student.id, isStaff ? batchFilter : student.batchId, d.date);
                    const hasSp = slotsD.some((s) => s.kind !== 'regular');
                    const active = classDate === d.date;
                    return (
                      <button
                        key={d.date}
                        onClick={() => setClassDate(d.date)}
                        className={cn(
                          'relative py-2.5 rounded-[12px] border text-center min-w-0 transition-colors',
                          active ? 'bg-[#141413] text-white border-[#141413]' : 'ivory-tile border-[#E0D9CC] text-[#141413]'
                        )}
                      >
                        <div className="text-[9px] uppercase font-semibold opacity-65">{d.dayShort}</div>
                        <div className="font-display text-[15px] font-semibold leading-tight mt-0.5 tabular-nums">{d.dayNum}</div>
                        {hasSp && <span className={cn('absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full', active ? 'bg-[#E2A27A]' : 'bg-[#C87143]')} />}
                      </button>
                    );
                  })}
                </div>

                {isStaff && (
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {state.batches.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setBatchFilter(b.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-[11px] font-semibold border shrink-0',
                          batchFilter === b.id ? 'bg-[#141413] text-white border-[#141413]' : 'bg-white text-[#5C5852] border-[#E0D9CC]'
                        )}
                      >
                        {b.code}
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-2.5">
                  {getSlotsForStudentOnDate(state.timetable, student.id, isStaff ? batchFilter : student.batchId, classDate).map((sl) => (
                    <div
                      key={sl.id}
                      className={cn(
                        'rounded-[14px] border p-4 space-y-1.5',
                        sl.kind === 'extra'
                          ? 'bg-[#181817] text-white border-[#C87143]/40'
                          : 'ivory-tile border-[#E0D9CC] text-[#141413]'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-display text-[14.5px] font-semibold">{sl.subject}</div>
                        <span className={cn('text-[11px] font-semibold shrink-0 tabular-nums', sl.kind === 'extra' ? 'text-[#E2A27A]' : 'text-[#B05C31]')}>{sl.startTime}</span>
                      </div>
                      <div className={cn('text-[11.5px]', sl.kind === 'extra' ? 'text-white/60' : 'text-[#6B655C]')}>
                        {sl.teacher} · {sl.room} · {sl.topic}
                      </div>
                      {sl.kind !== 'regular' && (
                        <span className="inline-block text-[9.5px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5 rounded-full bg-[#C87143] text-white">
                          {sl.kind === 'extra' ? (sl.targetScope === 'individual' ? 'Personal 1-on-1' : 'Extra Class') : sl.kind}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {screen === 'attendance' && (
              isStaff ? (
                <div className="space-y-2.5">
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {state.batches.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setBatchFilter(b.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-[11px] font-semibold border shrink-0',
                          batchFilter === b.id ? 'bg-[#141413] text-white border-[#141413]' : 'bg-white text-[#5C5852] border-[#E0D9CC]'
                        )}
                      >
                        {b.code}
                      </button>
                    ))}
                  </div>
                  {state.students.filter((s) => s.batchId === batchFilter).map((stu) => {
                    const entry = state.attendance.find((a) => a.studentId === stu.id && a.date === attDate);
                    const cur: TmsAttendanceStatus = entry?.status || 'present';
                    return (
                      <div key={stu.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold truncate">#{stu.rollNo} {stu.fullName}</span>
                          <span className="text-[10.5px] text-[#7D766B] shrink-0 tabular-nums">{entry?.arrivalTime || '—'}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {(['present', 'absent', 'late', 'leave'] as TmsAttendanceStatus[]).map((st) => (
                            <button
                              key={st}
                              onClick={() => markAttendance(stu.id, attDate, st)}
                              className={cn(
                                'py-1.5 rounded-[8px] text-[10.5px] font-semibold capitalize border transition-colors',
                                cur === st
                                  ? st === 'present'
                                    ? 'bg-[#1F6A4A] text-white border-[#1F6A4A]'
                                    : st === 'absent'
                                      ? 'bg-[#A8322D] text-white border-[#A8322D]'
                                      : st === 'late'
                                        ? 'bg-[#C87143] text-white border-[#C87143]'
                                        : 'bg-[#141413] text-white border-[#141413]'
                                  : 'bg-[#F5F2EC] text-[#5C5852] border-[#E0D9CC]'
                              )}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="obsidian-pass rounded-[16px] p-5 text-white flex items-center gap-4">
                    <div className="relative h-[74px] w-[74px] shrink-0 flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                        <circle
                          cx="50"
                          cy="50"
                          r="42"
                          fill="none"
                          stroke={myAttPct >= 75 ? '#E2A27A' : '#E07A74'}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 42}
                          strokeDashoffset={2 * Math.PI * 42 * (1 - myAttPct / 100)}
                        />
                      </svg>
                      <span className="absolute font-display text-[15px] font-semibold text-white tabular-nums">{myAttPct}%</span>
                    </div>
                    <div>
                      <div className="font-display text-[16px] font-medium">{myPresent} of {myHistory.length} attended</div>
                      <div className="text-[11.5px] text-white/60 mt-0.5 capitalize">
                        Today: {myToday?.status || 'Pending'}{myToday?.arrivalTime ? ` · ${myToday.arrivalTime}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="ivory-tile border border-[#E0D9CC] rounded-[14px] divide-y divide-[#EAE4DA] overflow-hidden">
                    {myHistory.map((h) => (
                      <div key={h.date} className="px-4 py-3.5 flex items-center justify-between text-[12.5px]">
                        <span className="font-medium tabular-nums">{h.date}</span>
                        <div className="flex items-center gap-2.5">
                          <span className="text-[11px] text-[#7D766B] tabular-nums">{h.arrivalTime || '—'}</span>
                          <span className={cn(
                            'px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize',
                            h.status === 'absent' ? 'bg-[#FBECEB] text-[#A8322D]' : h.status === 'late' ? 'bg-[#FBF3E6] text-[#9A5D12]' : 'bg-[#EAF3EE] text-[#1F6A4A]'
                          )}>
                            {h.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}

            {screen === 'absentees' && isStaff && (
              <div className="space-y-3">
                <div className="grid grid-cols-6 gap-1">
                  {TMS_CALENDAR_DAYS.map((d) => {
                    const cnt = state.attendance.filter((a) => a.date === d.date && a.status === 'absent').length;
                    const active = d.date === attDate;
                    return (
                      <button
                        key={d.date}
                        onClick={() => setAttDate(d.date)}
                        className={cn(
                          'py-2 px-0.5 rounded-[10px] border text-center min-w-0',
                          active ? 'bg-[#141413] text-white border-[#141413]' : 'ivory-tile border-[#E0D9CC]'
                        )}
                      >
                        <div className="text-[8.5px] opacity-65">{d.label}</div>
                        <div className="text-[11px] font-bold">{d.day}</div>
                        <div className={cn('text-[9px] font-semibold', active ? 'text-[#E2A27A]' : 'text-[#A8322D]')}>{cnt}</div>
                      </button>
                    );
                  })}
                </div>
                {absentees.length > 0 && (
                  <button
                    onClick={() => shareAbsenteesWithParents(attDate, absentees.map((x) => x.stu.id))}
                    className="w-full py-3 rounded-full bg-[#A8322D] text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Notify All {absentees.length} Parents
                  </button>
                )}
                {absentees.map(({ stu, entry }) => (
                  <div key={stu.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-3.5 flex items-center justify-between gap-2 text-[12.5px]">
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{stu.fullName}</div>
                      <div className="text-[11px] text-[#7D766B]">{stu.parentName}</div>
                    </div>
                    {entry.sharedWithParent ? (
                      <span className="text-[10.5px] font-semibold text-[#1F6A4A] shrink-0">Sent</span>
                    ) : (
                      <button
                        onClick={() => shareAbsenteesWithParents(attDate, [stu.id])}
                        className="px-3 py-1 rounded-full border border-[#E4BFBC] bg-[#FBECEB] text-[#A8322D] text-[10.5px] font-semibold shrink-0"
                      >
                        Notify
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {screen === 'fees' && role !== 'student' && (
              <div className="space-y-2.5">
                {(role === 'parent'
                  ? state.students.filter((s) => s.id === student.id)
                  : state.students.filter((s) => s.feeStatus !== 'paid').slice(0, 15)
                ).map((stu) => {
                  const bal = Math.max(0, stu.monthlyFee - stu.feePaid);
                  return (
                    <div key={stu.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-[14px] font-semibold">{stu.fullName}</div>
                          <div className="text-[11px] text-[#7D766B]">{stu.parentName} · {stu.parentPhone}</div>
                        </div>
                        <span className={cn('text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums', stu.feeStatus === 'paid' ? 'bg-[#EAF3EE] text-[#1F6A4A]' : 'bg-[#FBECEB] text-[#A8322D]')}>
                          {stu.feeStatus === 'paid' ? 'Paid' : formatINR(bal)}
                        </span>
                      </div>
                      {bal > 0 && (
                        <div className="flex gap-2">
                          {isStaff && (
                            <button
                              onClick={() => sendFeeReminder(stu.id)}
                              className="flex-1 py-2 rounded-full border border-[#D5CEC1] bg-white text-[11.5px] font-semibold inline-flex items-center justify-center gap-1"
                            >
                              <BellRing className="h-3 w-3 text-[#C87143]" /> Remind
                            </button>
                          )}
                          <button
                            onClick={() => recordFeePayment(stu.id, bal, role === 'parent' ? 'UPI (Demo)' : 'Cash')}
                            className="flex-1 py-2 rounded-full bg-[#141413] text-white text-[11.5px] font-semibold"
                          >
                            {role === 'parent' ? 'Pay (Demo)' : 'Mark Paid'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {screen === 'extra' && (
              <div className="space-y-3">
                {isStaff && (
                  <div className="ivory-tile border border-[#E0D9CC] rounded-[16px] p-4 space-y-3 text-[12px]">
                    <div className="font-display text-[14px] font-semibold">Assign Extra Class</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setExScope('batch')}
                        className={cn('py-2 rounded-full border font-semibold text-[11px]', exScope === 'batch' ? 'bg-[#141413] text-white border-[#141413]' : 'bg-white border-[#E0D9CC]')}
                      >
                        Entire Batch
                      </button>
                      <button
                        onClick={() => setExScope('individual')}
                        className={cn('py-2 rounded-full border font-semibold text-[11px]', exScope === 'individual' ? 'bg-[#141413] text-white border-[#141413]' : 'bg-white border-[#E0D9CC]')}
                      >
                        Individual
                      </button>
                    </div>
                    {exScope === 'batch' ? (
                      <select value={exBatch} onChange={(e) => setExBatch(e.target.value)} className="w-full h-9 rounded-[10px] border border-[#E0D9CC] px-3 bg-white">
                        {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    ) : (
                      <select value={exStudentId} onChange={(e) => setExStudentId(e.target.value)} className="w-full h-9 rounded-[10px] border border-[#E0D9CC] px-3 bg-white">
                        {state.students.slice(0, 30).map((s) => <option key={s.id} value={s.id}>#{s.rollNo} {s.fullName}</option>)}
                      </select>
                    )}
                    <input value={exSubject} onChange={(e) => setExSubject(e.target.value)} className="w-full h-9 rounded-[10px] border border-[#E0D9CC] px-3 bg-white" placeholder="Subject" />
                    <div className="grid grid-cols-3 gap-1.5">
                      <input type="date" value={exDate} onChange={(e) => setExDate(e.target.value)} className="h-9 rounded-[10px] border border-[#E0D9CC] px-1.5 text-[10.5px] bg-white" />
                      <input value={exStart} onChange={(e) => setExStart(e.target.value)} className="h-9 rounded-[10px] border border-[#E0D9CC] px-2 text-[11px] bg-white" />
                      <input value={exEnd} onChange={(e) => setExEnd(e.target.value)} className="h-9 rounded-[10px] border border-[#E0D9CC] px-2 text-[11px] bg-white" />
                    </div>
                    <button
                      onClick={() => {
                        if (!exSubject.trim()) return;
                        addTimetableSlot({
                          batchId: exBatch,
                          targetScope: exScope,
                          targetStudentIds: exScope === 'individual' ? [exStudentId] : undefined,
                          date: exDate,
                          startTime: exStart,
                          endTime: exEnd,
                          subject: exSubject.trim(),
                          teacher: 'Ashish Rathi',
                          room: 'Room 1',
                          topic: 'Extra session',
                          kind: 'extra',
                        });
                      }}
                      className="w-full py-2.5 rounded-full bg-[#C87143] text-white font-semibold"
                    >
                      Send Extra Class
                    </button>
                  </div>
                )}

                {specialClasses.map((sl) => (
                  <div key={sl.id} className="obsidian-pass text-white rounded-[14px] p-4 space-y-1.5 border border-[#C87143]/30">
                    <div className="text-[9.5px] uppercase tracking-[0.14em] font-semibold text-[#E2A27A]">
                      {sl.targetScope === 'individual' ? 'Personal 1-on-1' : sl.kind}
                    </div>
                    <div className="font-display text-[15px] font-medium">{sl.subject}</div>
                    <div className="text-[11.5px] text-white/60 tabular-nums">{sl.date} · {sl.startTime} – {sl.endTime} · {sl.room}</div>
                  </div>
                ))}
              </div>
            )}

            {screen === 'homework' && (
              <div className="space-y-2.5">
                {(isStaff ? state.homework : myHw).map((hw) => {
                  const sub = state.submissions.find((s) => s.homeworkId === hw.id && s.studentId === student.id);
                  return (
                    <div key={hw.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-4 space-y-2 text-[12px]">
                      <div className="font-display text-[13.5px] font-semibold">{hw.title}</div>
                      <div className="text-[#7D766B] text-[11px]">{hw.subject} · Due {hw.dueDate}</div>
                      <p className="text-[#5C5852] text-[12px] leading-relaxed">{hw.instructions}</p>
                      {role === 'student' && (
                        sub?.submitted ? (
                          <span className="inline-block text-[10.5px] font-semibold text-[#1F6A4A]">Submitted</span>
                        ) : (
                          <button
                            onClick={() => submitHomework(hw.id, student.id, 'Submitted via App')}
                            className="px-4 py-1.5 rounded-full bg-[#141413] text-white text-[11px] font-semibold"
                          >
                            Mark Submitted
                          </button>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {screen === 'results' && (
              <div className="space-y-2.5">
                {(isStaff ? state.results : myResults).map((r) => {
                  const sc = r.marks[student.id];
                  const pct = sc !== undefined ? Math.round((sc / r.maxMarks) * 100) : 0;
                  return (
                    <div key={r.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-display text-[13.5px] font-semibold">{r.testTitle}</div>
                        <div className="text-[11px] text-[#7D766B] mt-0.5">{r.subject} · {r.date}</div>
                      </div>
                      {!isStaff && sc !== undefined ? (
                        <div className="text-right tabular-nums">
                          <div className="font-display text-[18px] font-semibold leading-none">{sc}<span className="text-[12px] text-[#7D766B]">/{r.maxMarks}</span></div>
                          <div className="text-[10.5px] font-semibold text-[#1F6A4A] mt-0.5">{computeGrade(pct).grade} · {pct}%</div>
                        </div>
                      ) : (
                        <span className="text-[10.5px] font-semibold text-[#1F6A4A]">Published</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {screen === 'videos' && (
              <div className="space-y-2.5">
                {state.media.filter((m) => isStaff || m.batchId === student.batchId).map((m) => (
                  <div key={m.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-4 flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="font-display text-[13.5px] font-semibold truncate">{m.title}</div>
                      <div className="text-[11px] text-[#7D766B] mt-0.5">{m.timingOrSize}</div>
                    </div>
                    <button
                      onClick={() => toast.success(`Opening demo ${m.kind}: ${m.title}`)}
                      className="h-8 px-3.5 rounded-full bg-[#141413] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <Play className="h-3 w-3" /> Open
                    </button>
                  </div>
                ))}
              </div>
            )}

            {screen === 'students' && isStaff && (
              <div className="ivory-tile border border-[#E0D9CC] rounded-[14px] divide-y divide-[#EAE4DA] overflow-hidden">
                {state.students.slice(0, 25).map((s) => (
                  <div key={s.id} className="px-4 py-3 flex items-center justify-between text-[12px]">
                    <div>
                      <div className="font-semibold">#{s.rollNo} {s.fullName}</div>
                      <div className="text-[10.5px] text-[#7D766B]">{s.parentName} · {s.parentPhone}</div>
                    </div>
                    <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', s.feeStatus === 'paid' ? 'bg-[#EAF3EE] text-[#1F6A4A]' : 'bg-[#FBECEB] text-[#A8322D]')}>
                      {s.feeStatus === 'paid' ? 'Paid' : 'Due'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {screen === 'alerts' && role === 'parent' && (
              <div className="space-y-2.5">
                {myAlerts.map((a) => (
                  <div key={a.id} className="ivory-tile border border-[#E4C9B6] rounded-[14px] p-4 text-[12px] space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B05C31]">{a.type} · App + WA</span>
                      <span className="text-[10px] text-[#7D766B] tabular-nums">{a.sentAt}</span>
                    </div>
                    <p className="text-[#2E2C29] leading-relaxed">{a.message}</p>
                  </div>
                ))}
              </div>
            )}

            {screen === 'leave' && (
              <div className="space-y-3">
                {role === 'student' && (
                  <div className="rounded-[14px] border border-[#E4C9B6] bg-[#FBF1EB] p-4 text-[12.5px] text-[#5E3219] flex items-start gap-2.5">
                    <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#C87143]" />
                    <span><strong>Parent Only:</strong> Leave applications can strictly be submitted from the Parent portal.</span>
                  </div>
                )}
                {role === 'parent' && (
                  <div className="ivory-tile border border-[#E0D9CC] rounded-[16px] p-4 space-y-3">
                    <div className="font-display text-[14px] font-semibold">Apply Leave for {student.fullName}</div>
                    <textarea
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      placeholder="Write reason..."
                      className="w-full rounded-[10px] border border-[#E0D9CC] bg-white p-3 text-[12.5px] min-h-[78px]"
                    />
                    <button
                      onClick={() => {
                        if (!leaveReason.trim()) return;
                        submitParentLeave({ studentId: student.id, fromDate: TMS_TODAY, toDate: TMS_TODAY, reason: leaveReason.trim() });
                        setLeaveReason('');
                      }}
                      className="w-full py-2.5 rounded-full bg-[#141413] text-white text-[12px] font-semibold"
                    >
                      Submit Request
                    </button>
                  </div>
                )}
                {isStaff && state.leaves.map((l) => {
                  const stu = state.students.find((s) => s.id === l.studentId);
                  return (
                    <div key={l.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-4 text-[12px] space-y-2.5">
                      <div className="flex justify-between">
                        <span className="font-semibold">{stu?.fullName}</span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D766B]">{l.status}</span>
                      </div>
                      <div className="text-[#5C5852]">{l.reason}</div>
                      {l.status === 'pending' && (
                        <div className="flex gap-2">
                          <button onClick={() => reviewLeave(l.id, true)} className="flex-1 py-2 rounded-full bg-[#1F6A4A] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button onClick={() => reviewLeave(l.id, false)} className="flex-1 py-2 rounded-full border border-[#E0D9CC] bg-white text-[#A8322D] text-[11px] font-semibold inline-flex items-center justify-center gap-1">
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {screen === 'notices' && (
              <div className="space-y-2.5">
                {myNotices.map((n) => (
                  <div key={n.id} className="ivory-tile border border-[#E0D9CC] rounded-[14px] p-4 space-y-1.5">
                    <div className="font-display text-[13.5px] font-semibold">{n.title}</div>
                    <p className="text-[12px] text-[#5C5852] leading-relaxed">{n.body}</p>
                    <div className="text-[10.5px] text-[#8A8378]">{n.authorName} · {n.createdAt}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Frosted Obsidian Dock (CRED / iOS Pro aesthetic!) */}
      <div className="absolute bottom-3 left-3.5 right-3.5 z-20 pointer-events-none">
        <nav className="pointer-events-auto h-[58px] rounded-[22px] bg-[#141413]/95 backdrop-blur-md border border-white/10 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.55)] grid grid-cols-4 px-1">
          {bottomTabs.map((t) => {
            const Icon = t.icon;
            const active = screen === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setScreen(t.id)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium tracking-[0.02em] transition-colors',
                  active ? 'text-[#E2A27A]' : 'text-white/50 hover:text-white/80'
                )}
              >
                <Icon className={cn('h-[18px] w-[18px]', active ? 'stroke-[2.1]' : 'stroke-[1.6]')} />
                <span>{t.label}</span>
                {active && <span className="absolute bottom-1 h-[3px] w-4 rounded-full bg-[#C87143]" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Luxury Slide-Out Drawer */}
      {drawerOpen && (
        <div className="absolute inset-0 z-30 bg-black/55 backdrop-blur-[2px] flex" onClick={() => setDrawerOpen(false)}>
          <div className="w-[78%] max-w-[270px] h-full obsidian-pass text-white p-5 flex flex-col justify-between border-r border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-9 w-9 rounded-full bg-white p-0.5" />
                  <div className="leading-tight">
                    <div className="font-display text-[13px] font-semibold tracking-[-0.01em]">B.S. Academy</div>
                    <div className="text-[9.5px] uppercase tracking-[0.14em] text-[#E2A27A]">Sahavia TMS</div>
                  </div>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[9.5px] uppercase tracking-[0.18em] text-white/40 font-semibold px-2 pb-1">Switch Experience</div>
                {(['admin', 'teacher', 'student', 'parent'] as TmsRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setScreen('dashboard');
                      setDrawerOpen(false);
                    }}
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-[12px] text-left text-[13px] font-medium capitalize flex items-center justify-between transition-colors',
                      role === r ? 'bg-[#C87143] text-white' : 'text-white/75 hover:bg-white/[0.08]'
                    )}
                  >
                    <span>{r}</span>
                    {role === r && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  openAction('install');
                }}
                className="w-full py-2.5 px-3 rounded-full bg-[#EFEAE0] text-[#141413] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" /> Install Android App
              </button>
              {onClose && (
                <button
                  onClick={onClose}
                  className="w-full py-2 rounded-full border border-white/20 text-white/70 text-[12px]"
                >
                  Close Preview
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <InstallAppModal open={installOpen} onClose={() => setInstallOpen(false)} />
    </div>
  );
};
