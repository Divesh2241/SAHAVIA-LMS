import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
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
import { AttendanceRing } from '@/components/shared/StudioPrimitives';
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

interface TileItem {
  id: Screen | 'install';
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string | number;
  badgeTone?: 'ink' | 'copper' | 'pine' | 'clay';
  accent?: boolean;
}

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

  // Quick Extra Class form (Admin/Teacher inside mobile app)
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
            .filter((s) => (s.date === TMS_TODAY) || (!s.date && s.dayOfWeek === 6))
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

  // Clean role-tailored 3-column tile grid (ZERO fee tile for students!)
  const tiles: TileItem[] = useMemo(() => {
    if (role === 'student') {
      return [
        { id: 'classes', label: 'Classes', icon: CalendarDays, badge: todaySlots.length, badgeTone: 'ink' },
        { id: 'attendance', label: 'Attendance', icon: CalendarCheck, badge: `${myAttPct}%`, badgeTone: myAttPct >= 75 ? 'pine' : 'clay' },
        { id: 'homework', label: 'Homework', icon: BookOpen, badge: myPendingHw, badgeTone: myPendingHw > 0 ? 'copper' : 'pine' },
        { id: 'results', label: 'Results', icon: FileBarChart2, badge: latestScoreText, badgeTone: 'pine' },
        { id: 'extra', label: 'Extra Class', icon: CalendarClock, badge: specialClasses.length, badgeTone: 'copper', accent: specialClasses.length > 0 },
        { id: 'videos', label: 'Videos', icon: Video, badge: state.media.filter((m) => m.batchId === student.batchId).length, badgeTone: 'ink' },
        { id: 'notices', label: 'Notices', icon: Megaphone, badge: myNotices.length, badgeTone: 'ink' },
        { id: 'leave', label: 'Leave', icon: Lock, badge: 'Locked', badgeTone: 'copper' },
        { id: 'install', label: 'Install App', icon: Download, badge: 'Demo', badgeTone: 'copper' },
      ];
    }
    if (role === 'parent') {
      return [
        { id: 'classes', label: 'Classes', icon: CalendarDays, badge: todaySlots.length, badgeTone: 'ink' },
        { id: 'attendance', label: 'Attendance', icon: CalendarCheck, badge: `${myAttPct}%`, badgeTone: myAttPct >= 75 ? 'pine' : 'clay' },
        { id: 'fees', label: 'Fees', icon: IndianRupee, badge: feeBal > 0 ? formatINR(feeBal) : 'Paid', badgeTone: feeBal > 0 ? 'clay' : 'pine', accent: feeBal > 0 },
        { id: 'results', label: 'Results', icon: FileBarChart2, badge: latestScoreText, badgeTone: 'pine' },
        { id: 'homework', label: 'Homework', icon: BookOpen, badge: myHw.length, badgeTone: 'ink' },
        { id: 'alerts', label: 'Alerts', icon: BellRing, badge: myAlerts.length, badgeTone: 'copper' },
        { id: 'extra', label: 'Extra Class', icon: CalendarClock, badge: specialClasses.length, badgeTone: 'copper' },
        { id: 'leave', label: 'Apply Leave', icon: CalendarCheck, badge: 'Parent', badgeTone: 'ink' },
        { id: 'install', label: 'Install App', icon: Download, badge: 'Demo', badgeTone: 'copper' },
      ];
    }
    return [
      { id: 'attendance', label: 'Mark Attend.', icon: CalendarCheck, badge: `${presentToday}/100`, badgeTone: 'pine', accent: true },
      { id: 'absentees', label: 'Absentees', icon: AlertTriangle, badge: absentees.length, badgeTone: absentees.length > 0 ? 'clay' : 'pine' },
      { id: 'fees', label: 'Fees', icon: IndianRupee, badge: `${unpaidCount} due`, badgeTone: unpaidCount > 0 ? 'copper' : 'pine' },
      { id: 'classes', label: 'Timetable', icon: CalendarDays, badge: 'Mon–Sat', badgeTone: 'ink' },
      { id: 'extra', label: 'Extra Class', icon: CalendarClock, badge: specialClasses.length, badgeTone: 'copper' },
      { id: 'students', label: 'Students', icon: Users, badge: state.students.length, badgeTone: 'ink' },
      { id: 'leave', label: 'Leave Req.', icon: CheckCircle2, badge: pendingLeaveCount, badgeTone: pendingLeaveCount > 0 ? 'copper' : 'ink' },
      { id: 'notices', label: 'Notices', icon: Megaphone, badge: state.notices.length, badgeTone: 'ink' },
      { id: 'install', label: 'Install App', icon: Download, badge: 'Demo', badgeTone: 'copper' },
    ];
  }, [role, todaySlots.length, myAttPct, myPendingHw, latestScoreText, specialClasses.length, state.media, student.batchId, myNotices.length, feeBal, myHw.length, myAlerts.length, presentToday, absentees.length, unpaidCount, state.students.length, pendingLeaveCount, state.notices.length]);

  // Crisp 4-tab bottom navigation (max 4, just like LPU Touch!)
  const bottomTabs: { id: Screen; label: string; icon: React.FC<{ className?: string }> }[] =
    role === 'student'
      ? [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
          { id: 'classes', label: 'Classes', icon: CalendarDays },
          { id: 'notices', label: 'Notices', icon: Megaphone },
          { id: 'results', label: 'Marks', icon: FileBarChart2 },
        ]
      : role === 'parent'
        ? [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
            { id: 'classes', label: 'Classes', icon: CalendarDays },
            { id: 'fees', label: 'Fees', icon: IndianRupee },
            { id: 'notices', label: 'Notices', icon: Megaphone },
          ]
        : [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
            { id: 'attendance', label: 'Attend.', icon: CalendarCheck },
            { id: 'fees', label: 'Fees', icon: IndianRupee },
            { id: 'notices', label: 'Notices', icon: Megaphone },
          ];

  const screenTitle: Record<Screen, string> = {
    dashboard: 'Dashboard',
    classes: role === 'admin' || role === 'teacher' ? 'Timetable' : 'Classes',
    attendance: 'Attendance',
    absentees: 'Absentees',
    fees: 'Fees',
    homework: 'Homework',
    results: 'Results',
    videos: 'Videos & Notes',
    extra: 'Extra Classes',
    students: 'Students (100)',
    alerts: 'Parent Alerts',
    leave: 'Leave',
    notices: 'Notices',
  };

  const roleSummary: Record<TmsRole, { name: string; tag: string }> = {
    admin: { name: 'Director', tag: 'Admin' },
    teacher: { name: 'Ashish Rathi', tag: 'Teacher' },
    student: { name: student.fullName, tag: `Student · #${student.rollNo}` },
    parent: { name: student.parentName, tag: `Parent · ${student.fullName}` },
  };

  const openTile = async (id: Screen | 'install') => {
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

  const badgeColors = {
    ink: 'bg-[#181817] text-white',
    copper: 'bg-[#C87143] text-white',
    pine: 'bg-[#1F6A4A] text-white',
    clay: 'bg-[#A8322D] text-white',
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-[#F5F2EC] text-[#181817] overflow-hidden select-none sm:select-auto">
      {/* Clean Minimal Top Header (LPU Touch clarity, Sahavia Obsidian+Stone polish) */}
      <header className="h-14 px-3.5 bg-white border-b border-[#E2DDD3] flex items-center justify-between gap-2 shrink-0 z-10">
        {screen === 'dashboard' ? (
          <button
            onClick={() => setDrawerOpen(true)}
            className="h-9 w-9 rounded-[3px] flex items-center justify-center text-[#181817] hover:bg-[#F3EFE8]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={() => setScreen('dashboard')}
            className="h-9 px-2 -ml-1 rounded-[3px] flex items-center gap-1 text-[13px] font-medium text-[#181817] hover:bg-[#F3EFE8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        )}

        <div className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[#181817] truncate">
          {screenTitle[screen]}
        </div>

        <button
          onClick={() => setScreen(role === 'parent' ? 'alerts' : 'notices')}
          className="relative h-9 w-9 rounded-[3px] flex items-center justify-center text-[#181817] hover:bg-[#F3EFE8]"
          aria-label="Notifications"
        >
          <Bell className="h-[19px] w-[19px]" />
          {(role === 'parent' ? myAlerts.length : myNotices.length) > 0 && (
            <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-[#C87143] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {Math.min(9, role === 'parent' ? myAlerts.length : myNotices.length)}
            </span>
          )}
        </button>
      </header>

      {/* Main Scrollable Screen Body */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-3.5 py-4 space-y-5">
        {/* ======================== DASHBOARD ======================== */}
        {screen === 'dashboard' && (
          <>
            {/* Compact Role Pill (tap to switch role quickly during live pitch!) */}
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 min-w-0"
              >
                <span className="h-7 w-7 rounded-[3px] bg-[#181817] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  {role.slice(0, 1).toUpperCase()}
                </span>
                <div className="text-left min-w-0 leading-tight">
                  <div className="text-[13px] font-semibold text-[#181817] truncate">{roleSummary[role].name}</div>
                  <div className="text-[10.5px] text-[#716D66] truncate">{roleSummary[role].tag} · Tap to switch</div>
                </div>
              </button>
              <button
                onClick={() => openTile('install')}
                className="h-7 px-2.5 rounded-[3px] bg-[#C87143] hover:bg-[#B05C31] text-white text-[10.5px] font-semibold inline-flex items-center gap-1 shrink-0"
              >
                <Download className="h-3 w-3" /> App
              </button>
            </div>

            {/* Section 1: Today's Timetable (clean horizontal swipe cards!) */}
            <section className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[15px] font-semibold text-[#181817]">Today&apos;s Timetable</h2>
                <button
                  onClick={() => setScreen('classes')}
                  className="text-[11px] font-semibold text-[#C87143] inline-flex items-center gap-0.5"
                >
                  5-Day View <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {todaySlots.length === 0 ? (
                <div className="rounded-[4px] border border-[#E2DDD3] bg-white py-7 text-center text-[13px] text-[#8C877E]">
                  No Timetable Available
                </div>
              ) : (
                <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-0.5 px-0.5">
                  {todaySlots.map((sl) => (
                    <button
                      key={sl.id}
                      onClick={() => setScreen('classes')}
                      className={cn(
                        'w-[210px] shrink-0 rounded-[4px] border p-3 text-left transition-colors',
                        sl.kind === 'extra'
                          ? 'bg-[#181817] text-white border-[#181817]'
                          : 'bg-white text-[#181817] border-[#E2DDD3]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn('text-[10.5px] font-semibold tabular-nums', sl.kind === 'extra' ? 'text-[#E09A72]' : 'text-[#8F4824]')}>
                          {sl.startTime}
                        </span>
                        {sl.kind !== 'regular' && (
                          <span className={cn('text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-[2px]', sl.kind === 'extra' ? 'bg-[#C87143] text-white' : 'bg-[#FBF3E6] text-[#9A5D12]')}>
                            {sl.kind === 'extra' ? 'Extra' : sl.kind === 'cancelled' ? 'Off' : 'Moved'}
                          </span>
                        )}
                      </div>
                      <div className="font-display text-[13.5px] font-semibold mt-1 truncate">{sl.subject}</div>
                      <div className={cn('text-[11px] truncate mt-0.5', sl.kind === 'extra' ? 'text-white/65' : 'text-[#716D66]')}>
                        {sl.teacher} · {sl.room}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Section 2: Ultra-Clear 3-Column Icon Tile Grid */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-[15px] font-semibold text-[#181817]">Quick Menu</h2>
                  <p className="text-[11px] text-[#716D66]">Tap any tile to open.</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {tiles.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      onClick={() => openTile(tile.id)}
                      className={cn(
                        'relative rounded-[6px] border bg-white p-2 flex flex-col items-center justify-between min-h-[104px] transition-all active:scale-[0.97]',
                        tile.accent ? 'border-[#C87143] ring-1 ring-[#C87143]/25' : 'border-[#E2DDD3] hover:border-[#C8BDB0]'
                      )}
                    >
                      {tile.badge !== undefined && (
                        <span
                          className={cn(
                            'absolute -top-2 right-1.5 text-[9.5px] font-bold px-1.5 py-0.5 rounded-[3px] tabular-nums leading-none shadow-sm',
                            badgeColors[tile.badgeTone || 'ink']
                          )}
                        >
                          {tile.badge}
                        </span>
                      )}
                      <div className="flex-1 flex items-center justify-center pt-2">
                        <Icon className={cn('h-7 w-7 stroke-[1.6]', tile.accent ? 'text-[#C87143]' : 'text-[#181817]')} />
                      </div>
                      <span className="w-full py-1 px-1 rounded-[3px] bg-[#F6E9DF] text-[#5E3219] text-[10.5px] font-semibold text-center leading-tight truncate">
                        {tile.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* ======================== CLASSES / TIMETABLE ======================== */}
        {screen === 'classes' && (
          <div className="space-y-3">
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
                      'relative py-2 rounded-[4px] border text-center min-w-0',
                      active ? 'bg-[#181817] text-white border-[#181817]' : 'bg-white border-[#E2DDD3] text-[#181817]'
                    )}
                  >
                    <div className="text-[9px] uppercase font-semibold opacity-70">{d.dayShort}</div>
                    <div className="text-[14px] font-bold leading-tight mt-0.5 tabular-nums">{d.dayNum}</div>
                    {hasSp && <span className={cn('absolute top-1 right-1 h-1.5 w-1.5 rounded-full', active ? 'bg-[#E09A72]' : 'bg-[#C87143]')} />}
                  </button>
                );
              })}
            </div>

            {isStaff && (
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {state.batches.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setBatchFilter(b.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-[3px] text-[11px] font-semibold border shrink-0',
                      batchFilter === b.id ? 'bg-[#181817] text-white border-[#181817]' : 'bg-white text-[#5C5852] border-[#E2DDD3]'
                    )}
                  >
                    {b.code}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              {getSlotsForStudentOnDate(state.timetable, student.id, isStaff ? batchFilter : student.batchId, classDate).map((sl) => (
                <div
                  key={sl.id}
                  className={cn(
                    'rounded-[4px] border p-3.5 bg-white space-y-1',
                    sl.kind === 'extra' ? 'border-[#C87143] bg-[#FBF1EB]/60' : 'border-[#E2DDD3]'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display text-[14px] font-semibold">{sl.subject}</div>
                    <span className="text-[11px] font-semibold text-[#8F4824] shrink-0 tabular-nums">{sl.startTime}</span>
                  </div>
                  <div className="text-[11.5px] text-[#5C5852]">{sl.teacher} · {sl.room} · {sl.topic}</div>
                  {sl.kind !== 'regular' && (
                    <span className="inline-block text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] bg-[#C87143] text-white">
                      {sl.kind === 'extra' ? (sl.targetScope === 'individual' ? 'Personal Extra' : 'Extra Class') : sl.kind}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================== ATTENDANCE ======================== */}
        {screen === 'attendance' && (
          isStaff ? (
            <div className="space-y-2.5">
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {state.batches.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setBatchFilter(b.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-[3px] text-[11px] font-semibold border shrink-0',
                      batchFilter === b.id ? 'bg-[#181817] text-white border-[#181817]' : 'bg-white text-[#5C5852] border-[#E2DDD3]'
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
                  <div key={stu.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-semibold truncate">#{stu.rollNo} {stu.fullName}</span>
                      <span className="text-[10.5px] text-[#716D66] shrink-0 tabular-nums">{entry?.arrivalTime || '—'}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(['present', 'absent', 'late', 'leave'] as TmsAttendanceStatus[]).map((st) => (
                        <button
                          key={st}
                          onClick={() => markAttendance(stu.id, attDate, st)}
                          className={cn(
                            'py-1.5 rounded-[3px] text-[10.5px] font-semibold capitalize border',
                            cur === st
                              ? st === 'present'
                                ? 'bg-[#1F6A4A] text-white border-[#1F6A4A]'
                                : st === 'absent'
                                  ? 'bg-[#A8322D] text-white border-[#A8322D]'
                                  : st === 'late'
                                    ? 'bg-[#C87143] text-white border-[#C87143]'
                                    : 'bg-[#181817] text-white border-[#181817]'
                              : 'bg-[#F5F2EC] text-[#5C5852] border-[#E2DDD3]'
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
              <div className="bg-white border border-[#E2DDD3] rounded-[4px] p-4 flex items-center gap-4">
                <AttendanceRing percent={myAttPct} size={72} strokeWidth={6} />
                <div>
                  <div className="font-display text-[15px] font-semibold">{myPresent} of {myHistory.length} attended</div>
                  <div className="text-[11.5px] text-[#716D66] mt-0.5 capitalize">
                    Today: {myToday?.status || 'Pending'}{myToday?.arrivalTime ? ` (${myToday.arrivalTime})` : ''}
                  </div>
                </div>
              </div>
              <div className="bg-white border border-[#E2DDD3] rounded-[4px] divide-y divide-[#EAE5DC]">
                {myHistory.map((h) => (
                  <div key={h.date} className="px-3.5 py-3 flex items-center justify-between text-[12px]">
                    <span className="font-medium tabular-nums">{h.date}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#716D66] tabular-nums">{h.arrivalTime || '—'}</span>
                      <span className={cn(
                        'px-2 py-0.5 rounded-[2px] text-[10px] font-bold capitalize',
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

        {/* ======================== ABSENTEES (Admin/Teacher) ======================== */}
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
                      'py-1.5 px-0.5 rounded-[3px] border text-center min-w-0',
                      active ? 'bg-[#181817] text-white border-[#181817]' : 'bg-white border-[#E2DDD3]'
                    )}
                  >
                    <div className="text-[8.5px] opacity-70">{d.label}</div>
                    <div className="text-[11px] font-bold">{d.day}</div>
                    <div className={cn('text-[9px] font-semibold', active ? 'text-[#E09A72]' : 'text-[#A8322D]')}>{cnt}</div>
                  </button>
                );
              })}
            </div>
            {absentees.length > 0 && (
              <button
                onClick={() => shareAbsenteesWithParents(attDate, absentees.map((x) => x.stu.id))}
                className="w-full py-2.5 rounded-[3px] bg-[#A8322D] text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Share2 className="h-3.5 w-3.5" /> Notify All {absentees.length} Parents (Demo)
              </button>
            )}
            <div className="space-y-2">
              {absentees.map(({ stu, entry }) => (
                <div key={stu.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3 flex items-center justify-between gap-2 text-[12px]">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{stu.fullName}</div>
                    <div className="text-[10.5px] text-[#716D66]">{stu.parentName}</div>
                  </div>
                  {entry.sharedWithParent ? (
                    <span className="text-[10.5px] font-semibold text-[#1F6A4A] shrink-0">Sent</span>
                  ) : (
                    <button
                      onClick={() => shareAbsenteesWithParents(attDate, [stu.id])}
                      className="px-2.5 py-1 rounded-[3px] border border-[#E4BFBC] bg-[#FBECEB] text-[#A8322D] text-[10.5px] font-semibold shrink-0"
                    >
                      Notify
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================== FEES (Never visible to Student!) ======================== */}
        {screen === 'fees' && role !== 'student' && (
          <div className="space-y-2.5">
            {(role === 'parent'
              ? state.students.filter((s) => s.id === student.id)
              : state.students.filter((s) => s.feeStatus !== 'paid').slice(0, 15)
            ).map((stu) => {
              const bal = Math.max(0, stu.monthlyFee - stu.feePaid);
              return (
                <div key={stu.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[13px] font-semibold">{stu.fullName}</div>
                      <div className="text-[11px] text-[#716D66]">{stu.parentName} · {stu.parentPhone}</div>
                    </div>
                    <span className={cn('text-[11px] font-bold px-2 py-0.5 rounded-[2px] tabular-nums', stu.feeStatus === 'paid' ? 'bg-[#EAF3EE] text-[#1F6A4A]' : 'bg-[#FBECEB] text-[#A8322D]')}>
                      {stu.feeStatus === 'paid' ? 'Paid' : formatINR(bal)}
                    </span>
                  </div>
                  {bal > 0 && (
                    <div className="flex gap-2">
                      {isStaff && (
                        <button
                          onClick={() => sendFeeReminder(stu.id)}
                          className="flex-1 py-2 rounded-[3px] border border-[#E2DDD3] text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                        >
                          <BellRing className="h-3 w-3 text-[#C87143]" /> App + WA
                        </button>
                      )}
                      <button
                        onClick={() => recordFeePayment(stu.id, bal, role === 'parent' ? 'UPI (Demo)' : 'Cash')}
                        className="flex-1 py-2 rounded-[3px] bg-[#1F6A4A] text-white text-[11px] font-semibold"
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

        {/* ======================== EXTRA CLASS (Quick Schedule + List) ======================== */}
        {screen === 'extra' && (
          <div className="space-y-3">
            {isStaff && (
              <div className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 space-y-2.5 text-[12px]">
                <div className="font-display text-[13.5px] font-semibold">Assign Extra Class</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setExScope('batch')}
                    className={cn('py-1.5 rounded-[3px] border font-semibold text-[11px]', exScope === 'batch' ? 'bg-[#181817] text-white border-[#181817]' : 'bg-[#F5F2EC] border-[#E2DDD3]')}
                  >
                    Entire Batch
                  </button>
                  <button
                    onClick={() => setExScope('individual')}
                    className={cn('py-1.5 rounded-[3px] border font-semibold text-[11px]', exScope === 'individual' ? 'bg-[#181817] text-white border-[#181817]' : 'bg-[#F5F2EC] border-[#E2DDD3]')}
                  >
                    Individual
                  </button>
                </div>
                {exScope === 'batch' ? (
                  <select value={exBatch} onChange={(e) => setExBatch(e.target.value)} className="w-full h-9 rounded-[3px] border border-[#E2DDD3] px-2.5 bg-white">
                    {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                ) : (
                  <select value={exStudentId} onChange={(e) => setExStudentId(e.target.value)} className="w-full h-9 rounded-[3px] border border-[#E2DDD3] px-2.5 bg-white">
                    {state.students.slice(0, 30).map((s) => <option key={s.id} value={s.id}>#{s.rollNo} {s.fullName}</option>)}
                  </select>
                )}
                <input value={exSubject} onChange={(e) => setExSubject(e.target.value)} className="w-full h-9 rounded-[3px] border border-[#E2DDD3] px-2.5" placeholder="Subject" />
                <div className="grid grid-cols-3 gap-1.5">
                  <input type="date" value={exDate} onChange={(e) => setExDate(e.target.value)} className="h-9 rounded-[3px] border border-[#E2DDD3] px-1.5 text-[10.5px]" />
                  <input value={exStart} onChange={(e) => setExStart(e.target.value)} className="h-9 rounded-[3px] border border-[#E2DDD3] px-2 text-[11px]" />
                  <input value={exEnd} onChange={(e) => setExEnd(e.target.value)} className="h-9 rounded-[3px] border border-[#E2DDD3] px-2 text-[11px]" />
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
                  className="w-full py-2.5 rounded-[3px] bg-[#C87143] text-white font-semibold"
                >
                  Send Extra Class
                </button>
              </div>
            )}

            {specialClasses.length === 0 ? (
              <div className="bg-white border border-[#E2DDD3] rounded-[4px] p-6 text-center text-[12px] text-[#716D66]">No extra classes scheduled.</div>
            ) : (
              specialClasses.map((sl) => (
                <div key={sl.id} className="bg-white border border-[#C87143]/60 rounded-[4px] p-3.5 space-y-1 text-[12px]">
                  <div className="font-display font-semibold text-[13.5px]">{sl.subject}</div>
                  <div className="text-[#716D66]">{sl.date} · {sl.startTime} – {sl.endTime} · {sl.room}</div>
                  <span className="inline-block text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] bg-[#C87143] text-white">
                    {sl.targetScope === 'individual' ? 'Personal 1-on-1' : sl.kind}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* ======================== HOMEWORK ======================== */}
        {screen === 'homework' && (
          <div className="space-y-2.5">
            {(isStaff ? state.homework : myHw).map((hw) => {
              const sub = state.submissions.find((s) => s.homeworkId === hw.id && s.studentId === student.id);
              return (
                <div key={hw.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 space-y-1.5 text-[12px]">
                  <div className="font-semibold text-[13px]">{hw.title}</div>
                  <div className="text-[#716D66] text-[11px]">{hw.subject} · Due {hw.dueDate}</div>
                  <p className="text-[#5C5852] text-[11.5px]">{hw.instructions}</p>
                  {role === 'student' && (
                    sub?.submitted ? (
                      <span className="inline-block text-[10.5px] font-bold text-[#1F6A4A]">Submitted</span>
                    ) : (
                      <button
                        onClick={() => submitHomework(hw.id, student.id, 'Submitted via TMS Mobile App')}
                        className="px-3 py-1.5 rounded-[3px] bg-[#181817] text-white text-[11px] font-semibold"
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

        {/* ======================== RESULTS ======================== */}
        {screen === 'results' && (
          <div className="space-y-2.5">
            {(isStaff ? state.results : myResults).map((r) => {
              const sc = r.marks[student.id];
              const pct = sc !== undefined ? Math.round((sc / r.maxMarks) * 100) : 0;
              return (
                <div key={r.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 flex items-center justify-between gap-2 text-[12px]">
                  <div>
                    <div className="font-semibold">{r.testTitle}</div>
                    <div className="text-[11px] text-[#716D66]">{r.subject} · {r.date}</div>
                  </div>
                  {!isStaff && sc !== undefined ? (
                    <div className="text-right tabular-nums">
                      <div className="font-bold text-[14px]">{sc}/{r.maxMarks}</div>
                      <div className="text-[10.5px] font-semibold text-[#1F6A4A]">{computeGrade(pct).grade} · {pct}%</div>
                    </div>
                  ) : (
                    <span className="text-[10.5px] font-semibold text-[#1F6A4A]">Published</span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ======================== VIDEOS & NOTES ======================== */}
        {screen === 'videos' && (
          <div className="space-y-2.5">
            {state.media.filter((m) => isStaff || m.batchId === student.batchId).map((m) => (
              <div key={m.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 flex items-center justify-between gap-2 text-[12px]">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{m.title}</div>
                  <div className="text-[10.5px] text-[#716D66]">{m.timingOrSize}</div>
                </div>
                <button
                  onClick={() => toast.success(`Opening demo ${m.kind}: ${m.title}`)}
                  className="px-2.5 py-1.5 rounded-[3px] bg-[#181817] text-white text-[10.5px] font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Play className="h-3 w-3" /> Open
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ======================== STUDENTS ======================== */}
        {screen === 'students' && isStaff && (
          <div className="space-y-2">
            {state.students.slice(0, 25).map((s) => (
              <div key={s.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3 flex items-center justify-between text-[12px]">
                <div>
                  <div className="font-semibold">#{s.rollNo} {s.fullName}</div>
                  <div className="text-[10.5px] text-[#716D66]">{s.parentName} · {s.parentPhone}</div>
                </div>
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-[2px]', s.feeStatus === 'paid' ? 'bg-[#EAF3EE] text-[#1F6A4A]' : 'bg-[#FBECEB] text-[#A8322D]')}>
                  {s.feeStatus === 'paid' ? 'Paid' : 'Due'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ======================== PARENT ALERTS ======================== */}
        {screen === 'alerts' && role === 'parent' && (
          <div className="space-y-2.5">
            {myAlerts.map((a) => (
              <div key={a.id} className="bg-white border border-[#E8BFA7] rounded-[4px] p-3.5 text-[12px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-[10.5px] font-bold uppercase text-[#C87143]">{a.type} · App + WA</span>
                  <span className="text-[10px] text-[#716D66]">{a.sentAt}</span>
                </div>
                <p className="text-[#3F3C37] leading-relaxed">{a.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* ======================== LEAVE ======================== */}
        {screen === 'leave' && (
          <div className="space-y-3">
            {role === 'student' && (
              <div className="rounded-[4px] border border-[#E8BFA7] bg-[#FBF1EB] p-4 text-[12px] text-[#5E3219] flex items-start gap-2.5">
                <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#C87143]" />
                <span><strong>Parent Only:</strong> Leave applications can only be submitted from the Parent login.</span>
              </div>
            )}
            {role === 'parent' && (
              <div className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 space-y-2.5">
                <div className="text-[12.5px] font-semibold">Apply Leave for {student.fullName}</div>
                <textarea
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Write reason..."
                  className="w-full rounded-[3px] border border-[#E2DDD3] p-2.5 text-[12px] min-h-[70px]"
                />
                <button
                  onClick={() => {
                    if (!leaveReason.trim()) return;
                    submitParentLeave({ studentId: student.id, fromDate: TMS_TODAY, toDate: TMS_TODAY, reason: leaveReason.trim() });
                    setLeaveReason('');
                  }}
                  className="w-full py-2.5 rounded-[3px] bg-[#181817] text-white text-[12px] font-semibold"
                >
                  Submit Leave Request
                </button>
              </div>
            )}
            {isStaff && state.leaves.map((l) => {
              const stu = state.students.find((s) => s.id === l.studentId);
              return (
                <div key={l.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 text-[12px] space-y-2">
                  <div className="flex justify-between">
                    <span className="font-semibold">{stu?.fullName}</span>
                    <span className="text-[10px] font-bold uppercase text-[#716D66]">{l.status}</span>
                  </div>
                  <div className="text-[#5C5852]">{l.reason}</div>
                  {l.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => reviewLeave(l.id, true)} className="flex-1 py-1.5 rounded-[3px] bg-[#1F6A4A] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button onClick={() => reviewLeave(l.id, false)} className="flex-1 py-1.5 rounded-[3px] border border-[#E2DDD3] text-[#A8322D] text-[11px] font-semibold inline-flex items-center justify-center gap-1">
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ======================== NOTICES ======================== */}
        {screen === 'notices' && (
          <div className="space-y-2.5">
            {myNotices.map((n) => (
              <div key={n.id} className="bg-white border border-[#E2DDD3] rounded-[4px] p-3.5 space-y-1">
                <div className="font-semibold text-[13px]">{n.title}</div>
                <p className="text-[12px] text-[#5C5852] leading-relaxed">{n.body}</p>
                <div className="text-[10.5px] text-[#8C877E]">{n.authorName} · {n.createdAt}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Crisp 4-Tab Bottom Bar */}
      <nav className="h-14 bg-white border-t border-[#E2DDD3] grid grid-cols-4 shrink-0">
        {bottomTabs.map((t) => {
          const Icon = t.icon;
          const active = screen === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setScreen(t.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors',
                active ? 'text-[#C87143]' : 'text-[#716D66]'
              )}
            >
              <Icon className={cn('h-[18px] w-[18px]', active ? 'stroke-[2.2]' : 'stroke-[1.7]')} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Slide-out Role Switcher & Android Install Drawer */}
      {drawerOpen && (
        <div className="absolute inset-0 z-30 bg-black/50 flex" onClick={() => setDrawerOpen(false)}>
          <div className="w-[78%] max-w-[270px] h-full bg-[#181817] text-white p-5 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-8 w-8 rounded-full bg-white p-0.5" />
                  <div className="leading-tight">
                    <div className="font-display text-[13px] font-semibold">B.S. Academy</div>
                    <div className="text-[10px] text-white/50">TMS Mobile Demo</div>
                  </div>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="p-1 text-white/50 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] uppercase tracking-[0.14em] text-white/40 font-semibold px-1">Switch Role</div>
                {(['admin', 'teacher', 'student', 'parent'] as TmsRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setScreen('dashboard');
                      setDrawerOpen(false);
                    }}
                    className={cn(
                      'w-full px-3 py-2.5 rounded-[3px] text-left text-[13px] font-medium capitalize flex items-center justify-between',
                      role === r ? 'bg-[#C87143] text-white' : 'text-white/75 hover:bg-white/10'
                    )}
                  >
                    <span>{r}</span>
                    {role === r && <span className="text-[10px] uppercase font-bold">Active</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  openTile('install');
                }}
                className="w-full py-2.5 px-3 rounded-[3px] bg-white text-[#181817] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" /> Install Android App
              </button>
              {onClose && (
                <button
                  onClick={onClose}
                  className="w-full py-2 rounded-[3px] border border-white/20 text-white/75 text-[12px]"
                >
                  Exit Preview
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
