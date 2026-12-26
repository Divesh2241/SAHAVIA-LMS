import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Home,
  IndianRupee,
  Lock,
  Play,
  Share2,
  Wifi,
  XCircle,
} from 'lucide-react';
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

type MobileTab = 'home' | 'attendance' | 'fees' | 'study' | 'notices';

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
  } = useTms();

  const [tab, setTab] = useState<MobileTab>('home');
  const [date, setDate] = useState(TMS_TODAY);
  const [classDate, setClassDate] = useState(TMS_TODAY);
  const [batchFilter, setBatchFilter] = useState('batch-12-com');
  const [leaveReason, setLeaveReason] = useState('');

  const role = state.activeRole;
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const tabsByRole: Record<TmsRole, { key: MobileTab; label: string; icon: React.FC<{ className?: string }> }[]> = {
    admin: [
      { key: 'home', label: 'Home', icon: Home },
      { key: 'attendance', label: 'Attend', icon: CalendarCheck },
      { key: 'fees', label: 'Fees', icon: IndianRupee },
      { key: 'study', label: 'Study', icon: BookOpen },
      { key: 'notices', label: 'Notices', icon: Bell },
    ],
    teacher: [
      { key: 'home', label: 'Home', icon: Home },
      { key: 'attendance', label: 'Attend', icon: CalendarCheck },
      { key: 'fees', label: 'Fees', icon: IndianRupee },
      { key: 'study', label: 'Study', icon: BookOpen },
      { key: 'notices', label: 'Notices', icon: Bell },
    ],
    student: [
      { key: 'home', label: 'Home', icon: Home },
      { key: 'study', label: 'Study', icon: BookOpen },
      { key: 'notices', label: 'Notices', icon: Bell },
    ],
    parent: [
      { key: 'home', label: 'Home', icon: Home },
      { key: 'fees', label: 'Fees', icon: IndianRupee },
      { key: 'study', label: 'Study', icon: BookOpen },
      { key: 'notices', label: 'Leave', icon: Bell },
    ],
  };

  const navTabs = tabsByRole[role];
  const activeTab = navTabs.some((t) => t.key === tab) ? tab : 'home';

  const absentees = useMemo(
    () =>
      state.attendance
        .filter((a) => a.date === date && a.status === 'absent')
        .map((a) => ({ entry: a, stu: state.students.find((s) => s.id === a.studentId)! }))
        .filter((x) => Boolean(x.stu)),
    [state.attendance, state.students, date]
  );

  const presentToday = state.attendance.filter((a) => a.date === TMS_TODAY && (a.status === 'present' || a.status === 'late')).length;
  const feesCollected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const feesExpected = state.students.reduce((a, s) => a + s.monthlyFee, 0);
  const myToday = state.attendance.find((a) => a.studentId === student.id && a.date === TMS_TODAY);

  const istTime = new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <div className="flex flex-col h-full w-full bg-[#F3EFE8] text-[#181817] overflow-hidden select-none sm:select-auto">
      {/* Native Status Bar */}
      <div className="h-7 px-5 bg-[#181817] text-white flex items-center justify-between text-[11px] font-semibold shrink-0">
        <span>{istTime}</span>
        <div className="flex items-center gap-1.5 text-[10px]">
          <Wifi className="h-3 w-3" />
          <span>5G</span>
          <span className="inline-block w-5 h-2.5 rounded-[3px] border border-white/70 p-[1px]">
            <span className="block h-full w-4/5 rounded-[1px] bg-emerald-400" />
          </span>
        </div>
      </div>

      {/* App Header */}
      <div className="px-4 py-2.5 bg-[#181817] text-white border-b-2 border-[#C87143] shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-7 w-7 rounded-full bg-white p-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold leading-tight truncate">B.S. Academy Karnal</div>
              <div className="text-[10px] text-white/65 truncate">TMS Mobile App · Demo</div>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white">
              Close
            </button>
          )}
        </div>

        {/* Live Role Switcher inside Mobile App */}
        <div className="grid grid-cols-4 gap-1 bg-white/10 p-0.5 rounded-md">
          {(['admin', 'teacher', 'student', 'parent'] as TmsRole[]).map((r) => (
            <button
              key={r}
              onClick={() => {
                setRole(r);
                setTab('home');
              }}
              className={cn(
                'py-1 rounded text-[10px] font-semibold capitalize transition-colors',
                role === r ? 'bg-[#C87143] text-white' : 'text-white/75 hover:bg-white/10'
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Screen Body */}
      <div className="flex-1 overflow-y-auto mobile-scroll p-3.5 space-y-3">
        {/* ==================== HOME ==================== */}
        {activeTab === 'home' && (
          <>
            <div className="rounded-[4px] bg-[#181817] text-white p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-[#C87143] font-semibold">
                {role === 'admin' ? 'Owner View' : role === 'teacher' ? 'Teacher View' : role === 'student' ? 'Student View' : 'Parent View'}
              </div>
              <div className="text-base font-bold mt-0.5">
                {role === 'admin' ? 'Hi, Director' : role === 'teacher' ? 'Hi, Ashish Rathi' : role === 'student' ? 'Hi, Aarav Gupta' : 'Hi, Sunita Gupta'}
              </div>
              <div className="text-[11px] text-white/65 mt-0.5">
                {role === 'student' || role === 'parent'
                  ? `Class 12-COM · Roll #18 · Today: ${myToday?.status || 'pending'}${myToday?.arrivalTime ? ` (${myToday.arrivalTime})` : ''}`
                  : `${state.students.length} students · Classes 11–12`}
              </div>
            </div>

            {(role === 'admin' || role === 'teacher') && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setTab('attendance')} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 text-left">
                    <div className="text-[10px] text-[#716D66] font-medium">Present Today</div>
                    <div className="text-xl font-bold text-[#1F6A4A] mt-0.5 tabular-nums">{presentToday}/100</div>
                    <div className="text-[10px] text-[#716D66]">{absentees.length} absent</div>
                  </button>
                  <button onClick={() => setTab('fees')} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 text-left">
                    <div className="text-[10px] text-[#716D66] font-medium">Fees Received</div>
                    <div className="text-lg font-bold text-[#181817] mt-0.5 tabular-nums">{formatINR(feesCollected)}</div>
                    <div className="text-[10px] text-[#A8322D]">Due {formatINR(feesExpected - feesCollected)}</div>
                  </button>
                </div>

                {/* Top Absentee Calendar Strip */}
                <div className="bg-white border border-red-200 rounded-[4px] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#A8322D] flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5" /> Absentees ({absentees.length})
                    </span>
                    {absentees.length > 0 && (
                      <button
                        onClick={() => shareAbsenteesWithParents(date, absentees.map((x) => x.stu.id))}
                        className="text-[10px] font-semibold px-2 py-1 rounded bg-[#A8322D] text-white inline-flex items-center gap-1"
                      >
                        <Share2 className="h-2.5 w-2.5" /> Share All
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-6 gap-1 min-w-0">
                    {TMS_CALENDAR_DAYS.map((d) => {
                      const cnt = state.attendance.filter((a) => a.date === d.date && a.status === 'absent').length;
                      const active = d.date === date;
                      return (
                        <button
                          key={d.date}
                          onClick={() => setDate(d.date)}
                          className={cn(
                            'py-1.5 px-0.5 rounded border text-center min-w-0',
                            active ? 'bg-[#181817] text-white border-[#181817]' : 'bg-[#F5F2EC] border-[#DFDAD0]'
                          )}
                        >
                          <div className="text-[9px] opacity-75">{d.label}</div>
                          <div className="text-xs font-bold leading-none mt-0.5">{d.day}</div>
                          <div className={cn('text-[9px] font-semibold mt-0.5', active ? 'text-[#C87143]' : 'text-[#A8322D]')}>{cnt}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {absentees.slice(0, 4).map(({ stu, entry }) => (
                      <div key={stu.id} className="flex items-center justify-between text-[11px] bg-red-50/70 rounded px-2.5 py-1.5 border border-red-100">
                        <span className="font-medium truncate">{stu.fullName}</span>
                        {entry.sharedWithParent ? (
                          <span className="text-[10px] text-[#1F6A4A] font-semibold shrink-0">✓ Shared</span>
                        ) : (
                          <button
                            onClick={() => shareAbsenteesWithParents(date, [stu.id])}
                            className="text-[10px] text-[#A8322D] font-bold shrink-0"
                          >
                            Share →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {(role === 'student' || role === 'parent') && (
              <>
                {role === 'student' ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3">
                        <div className="text-[11px] text-[#716D66]">Today&apos;s Status</div>
                        <div className="text-sm font-bold text-[#1F6A4A] mt-0.5 capitalize">{myToday?.status || 'Pending'}</div>
                        <div className="text-[10px] text-[#716D66]">{myToday?.arrivalTime || 'Marked by faculty'}</div>
                      </div>
                      <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3">
                        <div className="text-[11px] text-[#716D66]">Homework</div>
                        <div className="text-sm font-bold text-[#181817] mt-0.5">
                          {state.homework.filter((h) => h.batchId === student.batchId).length} Assigned
                        </div>
                        <div className="text-[10px] text-[#716D66]">Check Study tab</div>
                      </div>
                    </div>

                    <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#181817]">Classes</span>
                        <span className="text-[10px] text-[#716D66]">{classDate}</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1">
                        {TMS_UPCOMING_DAYS.map((d) => {
                          const slotsD = getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, d.date);
                          const hasSp = slotsD.some((s) => s.kind !== 'regular');
                          const active = classDate === d.date;
                          return (
                            <button
                              key={d.date}
                              onClick={() => setClassDate(d.date)}
                              className={cn(
                                'relative py-1.5 rounded-[2px] border text-center',
                                active ? 'bg-[#181817] text-white border-[#181817]' : 'bg-[#F5F2EC] border-[#DFDAD0] text-[#181817]'
                              )}
                            >
                              <div className="text-[8.5px] uppercase opacity-70">{d.dayShort}</div>
                              <div className="text-[11px] font-bold leading-tight">{d.dayNum}</div>
                              {hasSp && <span className={cn('absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full', active ? 'bg-[#E8A985]' : 'bg-[#C87143]')} />}
                            </button>
                          );
                        })}
                      </div>
                      {getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, classDate).map((cls) => (
                        <div key={cls.id} className={cn('flex items-start justify-between gap-2 border-t border-[#EAE5DC] pt-2 text-[11px]', cls.kind === 'extra' && 'bg-[#FBF1EB] -mx-1 px-1.5 pb-1.5 rounded-[2px]')}>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#181817] flex items-center gap-1.5 flex-wrap">
                              <span>{cls.subject}</span>
                              {cls.kind === 'extra' && <span className="text-[8.5px] font-bold uppercase px-1 bg-[#C87143] text-white rounded-[2px]">Extra</span>}
                              {cls.kind === 'rescheduled' && <span className="text-[8.5px] font-bold uppercase px-1 bg-[#9A5D12] text-white rounded-[2px]">Changed</span>}
                            </div>
                            <div className="text-[10px] text-[#716D66]">{cls.teacher} · {cls.room}</div>
                          </div>
                          <span className="text-[10px] font-semibold text-[#8F4824] shrink-0 tabular-nums">{cls.startTime}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 space-y-2">
                      <div className="text-xs font-bold text-[#181817]">Notifications</div>
                      {getVisibleNoticesForRole(state.notices, 'student', student.batchId).slice(0, 2).map((n) => (
                        <div key={n.id} className="text-[11px] border-t border-[#EAE5DC] pt-1.5">
                          <div className="font-semibold">{n.title}</div>
                          <div className="text-[#716D66] line-clamp-2">{n.body}</div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3">
                        <div className="text-[11px] text-[#716D66]">Arrival Time</div>
                        <div className="text-sm font-bold text-[#1F6A4A] mt-0.5">{myToday?.arrivalTime || 'Absent'}</div>
                        <div className="text-[10px] text-[#716D66] capitalize">Status: {myToday?.status || '—'}</div>
                      </div>
                      <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3">
                        <div className="text-[11px] text-[#716D66]">Tuition Fees</div>
                        <div className={cn('text-sm font-bold mt-0.5', student.feeStatus === 'paid' ? 'text-[#1F6A4A]' : 'text-[#A8322D]')}>
                          {student.feeStatus === 'paid' ? 'Paid' : formatINR(student.monthlyFee - student.feePaid)}
                        </div>
                        <div className="text-[10px] text-[#716D66] capitalize">{student.feeStatus}</div>
                      </div>
                    </div>

                    <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#181817]">Ward&apos;s Classes</div>
                      <div className="grid grid-cols-5 gap-1">
                        {TMS_UPCOMING_DAYS.map((d) => {
                          const slotsD = getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, d.date);
                          const hasSp = slotsD.some((s) => s.kind !== 'regular');
                          const active = classDate === d.date;
                          return (
                            <button
                              key={d.date}
                              onClick={() => setClassDate(d.date)}
                              className={cn(
                                'relative py-1.5 rounded-[2px] border text-center',
                                active ? 'bg-[#181817] text-white border-[#181817]' : 'bg-[#F5F2EC] border-[#DFDAD0] text-[#181817]'
                              )}
                            >
                              <div className="text-[8.5px] uppercase opacity-70">{d.dayShort}</div>
                              <div className="text-[11px] font-bold leading-tight">{d.dayNum}</div>
                              {hasSp && <span className={cn('absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full', active ? 'bg-[#E8A985]' : 'bg-[#C87143]')} />}
                            </button>
                          );
                        })}
                      </div>
                      {getSlotsForStudentOnDate(state.timetable, student.id, student.batchId, classDate).map((cls) => (
                        <div key={cls.id} className="flex items-start justify-between gap-2 border-t border-[#EAE5DC] pt-1.5 text-[11px]">
                          <div className="min-w-0">
                            <div className="font-semibold text-[#181817] truncate">
                              {cls.subject}{cls.kind === 'extra' ? ' · Extra' : cls.kind === 'rescheduled' ? ' · Changed' : ''}
                            </div>
                            <div className="text-[10px] text-[#716D66]">{cls.teacher} · {cls.room}</div>
                          </div>
                          <span className="text-[10px] font-semibold text-[#8F4824] shrink-0 tabular-nums">{cls.startTime}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 space-y-2">
                      <div className="text-xs font-bold text-[#181817]">Alerts (App + WhatsApp)</div>
                      {state.alerts.filter((a) => a.studentId === student.id).slice(0, 3).map((a) => (
                        <div key={a.id} className="text-[11px] bg-[#FBF1EB] border border-[#E8BFA7] rounded p-2">
                          <div className="font-semibold text-[#8F4824] capitalize">{a.type} · App + WhatsApp</div>
                          <div className="text-[#3F3C37] mt-0.5">{a.message}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}

        {/* ==================== ATTENDANCE (Teacher / Admin) ==================== */}
        {activeTab === 'attendance' && (role === 'admin' || role === 'teacher') && (
          <div className="space-y-2.5">
            <div className="flex gap-1 overflow-x-auto pb-1">
              {state.batches.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBatchFilter(b.id)}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 border',
                    batchFilter === b.id ? 'bg-[#181817] text-white border-[#181817]' : 'bg-white text-[#5C5852] border-[#DFDAD0]'
                  )}
                >
                  {b.code}
                </button>
              ))}
            </div>

            {state.students
              .filter((s) => s.batchId === batchFilter)
              .map((stu) => {
                const entry = state.attendance.find((a) => a.studentId === stu.id && a.date === date);
                const cur: TmsAttendanceStatus = entry?.status || 'present';
                return (
                  <div key={stu.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-2.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">#{stu.rollNo} {stu.fullName}</div>
                        <div className="text-[10px] text-[#716D66]">
                          {entry?.arrivalTime ? `Arrived: ${entry.arrivalTime}` : 'No arrival time'}
                        </div>
                      </div>
                      <span className={cn(
                        'text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0',
                        stu.feeStatus === 'paid' ? 'bg-emerald-50 text-[#1F6A4A]' : 'bg-amber-50 text-amber-800'
                      )}>
                        {stu.feeStatus === 'paid' ? 'Fees Received' : `Due ${formatINR(stu.monthlyFee - stu.feePaid)}`}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(['present', 'absent', 'late', 'leave'] as TmsAttendanceStatus[]).map((st) => (
                        <button
                          key={st}
                          onClick={() => markAttendance(stu.id, date, st)}
                          className={cn(
                            'py-1 rounded text-[10px] font-semibold capitalize border',
                            cur === st
                              ? st === 'present'
                                ? 'bg-[#1F6A4A] text-white border-[#1F6A4A]'
                                : st === 'absent'
                                  ? 'bg-[#A8322D] text-white border-[#A8322D]'
                                  : st === 'late'
                                    ? 'bg-[#B05C31] text-white border-[#B05C31]'
                                    : 'bg-[#2E2D2A] text-white border-[#2E2D2A]'
                              : 'bg-[#F5F2EC] text-[#5C5852] border-[#DFDAD0]'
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
        )}

        {/* ==================== FEES AAYI ==================== */}
        {activeTab === 'fees' && (
          <div className="space-y-2.5">
            {(role === 'parent'
              ? state.students.filter((s) => s.id === student.id)
              : state.students.filter((s) => s.feeStatus !== 'paid').slice(0, 12)
            ).map((stu) => {
              const bal = Math.max(0, stu.monthlyFee - stu.feePaid);
              return (
                <div key={stu.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold">{stu.fullName}</div>
                      <div className="text-[10px] text-[#716D66]">{stu.parentName} · {stu.parentPhone}</div>
                    </div>
                    <span className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded',
                      stu.feeStatus === 'paid' ? 'bg-emerald-50 text-[#1F6A4A]' : 'bg-red-50 text-[#A8322D]'
                    )}>
                      {stu.feeStatus === 'paid' ? '✓ Paid' : formatINR(bal)}
                    </span>
                  </div>
                  {bal > 0 && (
                    <div className="flex gap-1.5">
                      {(role === 'admin' || role === 'teacher') && (
                        <button
                          onClick={() => sendFeeReminder(stu.id)}
                          className="flex-1 py-1.5 rounded border border-[#DFDAD0] text-[11px] font-semibold inline-flex items-center justify-center gap-1 hover:bg-[#F5F2EC]"
                        >
                          <BellRing className="h-3 w-3 text-[#C87143]" /> Remind
                        </button>
                      )}
                      <button
                        onClick={() => recordFeePayment(stu.id, bal, role === 'parent' ? 'UPI (Demo)' : 'Cash')}
                        className="flex-1 py-1.5 rounded bg-[#1F6A4A] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {role === 'parent' ? 'Pay Demo' : 'Mark Paid'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ==================== STUDY (HW, Marks, Video, Notes) ==================== */}
        {activeTab === 'study' && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#3F3C37]">Homework</div>
            {state.homework.slice(0, 3).map((hw) => {
              const sub = state.submissions.find((s) => s.homeworkId === hw.id && s.studentId === student.id);
              return (
                <div key={hw.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 text-[11px] space-y-1.5">
                  <div className="font-bold text-xs">{hw.title}</div>
                  <div className="text-[#716D66]">{hw.subject} · Due {hw.dueDate}</div>
                  {role === 'student' && (
                    sub?.submitted ? (
                      <span className="inline-block text-[10px] font-semibold text-[#1F6A4A]">✓ Submitted</span>
                    ) : (
                      <button
                        onClick={() => submitHomework(hw.id, student.id, 'Submitted via Mobile App')}
                        className="px-2.5 py-1 rounded bg-[#181817] text-white text-[10px] font-semibold"
                      >
                        Mark Submitted
                      </button>
                    )
                  )}
                </div>
              );
            })}

            <div className="text-xs font-bold text-[#3F3C37] pt-1">Results</div>
            {state.results.slice(0, 2).map((r) => {
              const score = r.marks[student.id];
              const pct = score !== undefined ? Math.round((score / r.maxMarks) * 100) : 0;
              return (
                <div key={r.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{r.testTitle}</div>
                    <div className="text-[10px] text-[#716D66]">{r.subject} · {r.date}</div>
                  </div>
                  {score !== undefined && (
                    <div className="text-right">
                      <div className="font-bold">{score}/{r.maxMarks}</div>
                      <div className="text-[10px] text-[#1F6A4A] font-semibold">{computeGrade(pct).grade}</div>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="text-xs font-bold text-[#3F3C37] pt-1">Missed Class Video &amp; Notes</div>
            {state.media.slice(0, 3).map((m) => (
              <div key={m.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-bold truncate">{m.title}</div>
                  <div className="text-[10px] text-[#716D66]">{m.timingOrSize}</div>
                </div>
                <button
                  onClick={() => toast.success(`Opening demo ${m.kind}: ${m.title}`)}
                  className="px-2.5 py-1 rounded bg-[#181817] text-white text-[10px] font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Play className="h-2.5 w-2.5" /> Open
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ==================== NOTICES & PARENT-ONLY LEAVE ==================== */}
        {activeTab === 'notices' && (
          <div className="space-y-3">
            {role === 'student' && (
              <div className="rounded-[4px] border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900 flex items-start gap-2">
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <span><strong>Locked:</strong> Leave request sirf Parent portal se hi bheji ja sakti hai.</span>
              </div>
            )}

            {role === 'parent' && (
              <div className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 space-y-2">
                <div className="text-xs font-bold">Apply Leave (Parent Only)</div>
                <textarea
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Write leave reason..."
                  className="w-full rounded border border-[#DFDAD0] p-2 text-xs min-h-[60px] focus:outline-none focus:ring-1 focus:ring-[#181817]"
                />
                <button
                  onClick={() => {
                    if (!leaveReason.trim()) return;
                    submitParentLeave({ studentId: student.id, fromDate: TMS_TODAY, toDate: TMS_TODAY, reason: leaveReason.trim() });
                    setLeaveReason('');
                  }}
                  className="w-full py-2 rounded bg-[#181817] text-white text-xs font-semibold"
                >
                  Submit Leave Request
                </button>
              </div>
            )}

            {(role === 'admin' || role === 'teacher') && state.leaves.map((l) => {
              const stu = state.students.find((s) => s.id === l.studentId);
              return (
                <div key={l.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="font-bold">{stu?.fullName}</span>
                    <span className="text-[10px] font-semibold uppercase text-[#716D66]">{l.status}</span>
                  </div>
                  <div className="text-[11px] text-[#5C5852]">{l.reason}</div>
                  {l.status === 'pending' && (
                    <div className="flex gap-1.5">
                      <button onClick={() => reviewLeave(l.id, true)} className="flex-1 py-1 rounded bg-[#1F6A4A] text-white text-[10px] font-semibold inline-flex items-center justify-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Approve
                      </button>
                      <button onClick={() => reviewLeave(l.id, false)} className="flex-1 py-1 rounded border border-[#DFDAD0] text-[#A8322D] text-[10px] font-semibold inline-flex items-center justify-center gap-1">
                        <XCircle className="h-3 w-3" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="text-xs font-bold text-[#3F3C37] pt-1">Admin Notices</div>
            {getVisibleNoticesForRole(state.notices, role, student.batchId).map((n) => (
              <div key={n.id} className="bg-white border border-[#DFDAD0] rounded-[4px] p-3 text-[11px] space-y-1">
                <div className="font-bold text-xs">{n.title}</div>
                <div className="text-[#5C5852]">{n.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Native Mobile Bottom Tab Bar */}
      <div className="h-14 bg-white border-t border-[#DFDAD0] grid shrink-0" style={{ gridTemplateColumns: `repeat(${navTabs.length}, 1fr)` }}>
        {navTabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors',
                active ? 'text-[#181817]' : 'text-[#8C877E] hover:text-[#5C5852]'
              )}
            >
              <Icon className={cn('h-4 w-4', active && 'stroke-[2.5]')} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Home Indicator Bar */}
      <div className="h-4 bg-white flex items-center justify-center shrink-0">
        <div className="w-28 h-1 rounded-full bg-slate-300" />
      </div>
    </div>
  );
};
