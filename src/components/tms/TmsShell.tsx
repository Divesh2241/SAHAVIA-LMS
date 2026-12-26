import React, { Suspense, lazy, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Download,
  Home,
  IndianRupee,
  LogOut,
  Menu,
  RotateCcw,
  Smartphone,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { InstallAppModal } from '@/components/shared/InstallAppModal';
import { useTms } from '@/store/TmsContext';
import { TmsRole } from '@/data/tmsSeed';
import { cn, getInitials } from '@/lib/utils';

const TmsMobileApp = lazy(() => import('@/components/tms/TmsMobileApp').then((m) => ({ default: m.TmsMobileApp })));

const TMS_NAV: Record<TmsRole, { label: string; to: string; icon: React.FC<{ className?: string }>; end?: boolean }[]> = {
  admin: [
    { label: 'Overview', to: '/tms', icon: Home, end: true },
    { label: 'Timetable & Extra', to: '/tms/timetable', icon: CalendarDays },
    { label: 'Attendance', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees', to: '/tms/fees', icon: IndianRupee },
    { label: 'Students', to: '/tms/students', icon: Users },
    { label: 'Study & Videos', to: '/tms/academics', icon: Video },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  teacher: [
    { label: 'Overview', to: '/tms', icon: Home, end: true },
    { label: 'Timetable & Extra', to: '/tms/timetable', icon: CalendarDays },
    { label: 'Attendance', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees', to: '/tms/fees', icon: IndianRupee },
    { label: 'Study & Videos', to: '/tms/academics', icon: Video },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  student: [
    { label: 'Home', to: '/tms', icon: Home, end: true },
    { label: 'Timetable', to: '/tms/timetable', icon: CalendarDays },
    { label: 'Homework & Marks', to: '/tms/academics', icon: BookOpen },
    { label: 'Notifications', to: '/tms/notices', icon: Bell },
  ],
  parent: [
    { label: 'Home', to: '/tms', icon: Home, end: true },
    { label: 'Timetable', to: '/tms/timetable', icon: CalendarDays },
    { label: 'Attendance', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees & Receipts', to: '/tms/fees', icon: IndianRupee },
    { label: 'Homework & Marks', to: '/tms/academics', icon: BookOpen },
    { label: 'Leave & Notices', to: '/tms/notices', icon: Bell },
  ],
};

const ROLE_LABELS: Record<TmsRole, { name: string; sub: string }> = {
  admin: { name: 'Director', sub: 'Admin' },
  teacher: { name: 'Ashish Rathi', sub: 'Teacher' },
  student: { name: 'Aarav Gupta', sub: 'Class 12-COM · #18' },
  parent: { name: 'Sunita Gupta', sub: 'Parent of Aarav' },
};

export const TmsShell: React.FC = () => {
  const { state, setRole, resetTms } = useTms();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [phonePreviewOpen, setPhonePreviewOpen] = useState(false);
  const [spinKey, setSpinKey] = useState(0);
  const [fullScreenMobile, setFullScreenMobile] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);

  const navItems = TMS_NAV[state.activeRole];
  const userInfo = ROLE_LABELS[state.activeRole];

  const sidebar = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#181817] text-white/80 border-r border-[#2A2927]">
      <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <BrandLogo size="sm" inverted subtitle="TMS · Classes 11–12" />
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="p-1 text-white/50 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1">
        <div className="px-3 mb-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Tuition Portal
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-[3px] text-[13.5px] font-medium transition-colors',
                  isActive
                    ? 'rail-link-active bg-white/[0.08] text-white'
                    : 'text-white/65 hover:bg-white/[0.04] hover:text-white'
                )
              }
            >
              <Icon className="h-[17px] w-[17px] shrink-0 opacity-85" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Secondary mode & reset actions quietly in footer */}
      <div className="p-4 border-t border-white/10 space-y-2.5 shrink-0">
        <button
          onClick={() => setInstallOpen(true)}
          className="w-full h-8 px-2.5 rounded-[3px] bg-copper hover:bg-copper-600 text-[11.5px] font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install Android Demo</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/login')}
            className="flex-1 h-8 px-2.5 rounded-[3px] border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-[11.5px] font-medium text-white/85 inline-flex items-center justify-center gap-1 transition-colors"
          >
            <span>Switch Mode</span>
            <ArrowUpRight className="h-3 w-3 text-[#D98C60]" />
          </button>
          <button
            onClick={resetTms}
            className="h-8 px-2.5 rounded-[3px] border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-[11.5px] text-white/70 inline-flex items-center gap-1 transition-colors"
            title="Reset demo data"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div className="h-8 w-8 rounded-[3px] bg-[#C87143] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
            {getInitials(userInfo.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-white truncate">{userInfo.name}</div>
            <div className="text-[11px] text-white/45 truncate">{userInfo.sub}</div>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="p-1.5 rounded-[3px] hover:bg-white/10 text-white/45 hover:text-white transition-colors"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground w-full max-w-full overflow-x-clip">
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-[248px] no-print">{sidebar(false)}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/60 no-print" onClick={() => setMobileOpen(false)}>
          <div className="w-[260px] max-w-[82vw] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebar(true)}
          </div>
        </div>
      )}

      <div className="min-h-screen lg:pl-[248px] min-w-0 flex flex-col">
        {/* Clean Mobile-First Architectural Topbar */}
        <header className="h-14 sm:h-16 sticky top-0 z-30 bg-[#F3EFE8] dark:bg-[#1A1A19] border-b border-border px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-4 no-print min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-1.5 -ml-1 rounded-[3px] hover:bg-surface-muted shrink-0" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="eyebrow-dot hidden sm:inline-block" />
              <span className="font-display text-[14px] sm:text-[15px] font-medium tracking-[-0.02em] text-foreground truncate">
                {userInfo.sub}
                <span className="hidden sm:inline"> Workspace</span>
              </span>
            </div>
            <span className="stamp-demo hidden md:inline-flex">Demo</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <select
              aria-label="Switch demo role"
              value={state.activeRole}
              onChange={(e) => {
                setRole(e.target.value as TmsRole);
                navigate('/tms');
              }}
              className="h-8 sm:h-9 rounded-[3px] border border-stonebg-400 dark:border-border bg-white dark:bg-surface px-2 sm:px-3 text-[12px] sm:text-[13px] font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-copper max-w-[116px] sm:max-w-none"
            >
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>

            <button
              onClick={() => {
                setSpinKey((k) => k + 1);
                setFullScreenMobile(false);
                setPhonePreviewOpen(true);
              }}
              className="h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-[3px] bg-copper hover:bg-copper-600 text-white text-[12px] sm:text-[13px] font-medium inline-flex items-center gap-1.5 sm:gap-2 transition-colors shrink-0"
              aria-label="Open Mobile App View"
            >
              <Smartphone className="h-4 w-4" />
              <span className="hidden sm:inline">Mobile View</span>
              <ArrowUpRight className="h-3.5 w-3.5 hidden sm:inline opacity-85" />
            </button>
          </div>
        </header>

        {/* Generous Breathable Mobile-Safe Canvas */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-3.5 sm:px-8 py-5 sm:py-8 min-w-0">
          <ErrorBoundary scope="tms">
            <Suspense fallback={<div className="py-12 text-center text-[13px] text-muted-foreground">Loading...</div>}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      {/* 3D Animated Mobile Preview Modal */}
      {phonePreviewOpen && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#111110]/85 backdrop-blur-sm',
            fullScreenMobile ? 'p-0' : 'p-0 sm:p-6'
          )}
          onClick={() => setPhonePreviewOpen(false)}
        >
          {!fullScreenMobile && (
            <div
              className="hidden sm:flex items-center gap-2.5 mb-3 bg-[#1F1F1D] border border-white/15 rounded-[3px] px-4 py-1.5 text-[12px] text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-medium text-[#D98C60]">Mobile App Preview</span>
              <span className="opacity-30">|</span>
              <button onClick={() => setSpinKey((k) => k + 1)} className="px-2 py-0.5 rounded-[2px] hover:bg-white/10">
                Replay
              </button>
              <button onClick={() => setFullScreenMobile(true)} className="px-2 py-0.5 rounded-[2px] hover:bg-white/10">
                Full Screen
              </button>
              <button onClick={() => setInstallOpen(true)} className="px-2 py-0.5 rounded-[2px] text-[#D98C60] hover:bg-white/10 inline-flex items-center gap-1">
                <Download className="h-3 w-3" /> Install
              </button>
              <button onClick={() => setPhonePreviewOpen(false)} className="px-2.5 py-0.5 rounded-[2px] bg-white/15 hover:bg-white/25 font-medium">
                Close
              </button>
            </div>
          )}

          <div
            key={spinKey}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'overflow-hidden flex flex-col',
              fullScreenMobile
                ? 'w-full h-full rounded-none'
                : 'w-full h-full sm:w-[375px] sm:h-[750px] sm:max-h-[85vh] sm:rounded-[40px] sm:border-[10px] sm:border-[#111110] sm:ring-1 sm:ring-white/20 sm:shadow-2xl phone-spin-in relative'
            )}
          >
            {!fullScreenMobile && (
              <div className="hidden sm:flex absolute top-2 left-1/2 -translate-x-1/2 z-20 w-24 h-5 rounded-full bg-[#111110] pointer-events-none" />
            )}
            <Suspense fallback={<div className="h-full w-full flex items-center justify-center bg-[#F3EFE8] text-xs">Loading app...</div>}>
              <TmsMobileApp onClose={() => setPhonePreviewOpen(false)} />
            </Suspense>
          </div>
        </div>
      )}
      <InstallAppModal open={installOpen} onClose={() => setInstallOpen(false)} />
    </div>
  );
};
