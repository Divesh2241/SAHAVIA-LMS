import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarCheck,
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
import { TmsMobileApp } from '@/components/tms/TmsMobileApp';
import { useTms } from '@/store/TmsContext';
import { TmsRole } from '@/data/tmsSeed';
import { cn, getInitials } from '@/lib/utils';

const TMS_NAV: Record<TmsRole, { label: string; to: string; icon: React.FC<{ className?: string }>; end?: boolean }[]> = {
  admin: [
    { label: 'Overview', to: '/tms', icon: Home, end: true },
    { label: 'Attendance', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees', to: '/tms/fees', icon: IndianRupee },
    { label: 'Students', to: '/tms/students', icon: Users },
    { label: 'Study & Videos', to: '/tms/academics', icon: Video },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  teacher: [
    { label: 'Overview', to: '/tms', icon: Home, end: true },
    { label: 'Attendance', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees', to: '/tms/fees', icon: IndianRupee },
    { label: 'Study & Videos', to: '/tms/academics', icon: Video },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  student: [
    { label: 'Home', to: '/tms', icon: Home, end: true },
    { label: 'Homework & Marks', to: '/tms/academics', icon: BookOpen },
    { label: 'Notifications', to: '/tms/notices', icon: Bell },
  ],
  parent: [
    { label: 'Home', to: '/tms', icon: Home, end: true },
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

  const navItems = TMS_NAV[state.activeRole];
  const userInfo = ROLE_LABELS[state.activeRole];

  const sidebar = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#1E2640] text-slate-200">
      <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <BrandLogo size="sm" inverted subtitle="B.S. Academy · Tuition" />
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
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
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[14px] font-medium transition-colors',
                  isActive
                    ? 'rail-link-active bg-white/[0.12] text-white'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Quiet secondary actions tucked cleanly in sidebar footer */}
      <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/login')}
            className="flex-1 py-1.5 px-2.5 rounded-md bg-white/[0.07] hover:bg-white/[0.12] text-xs text-slate-200 text-center transition-colors"
          >
            Switch Mode
          </button>
          <button
            onClick={resetTms}
            className="py-1.5 px-2.5 rounded-md bg-white/[0.07] hover:bg-white/[0.12] text-xs text-slate-300 inline-flex items-center gap-1 transition-colors"
            title="Reset demo data"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div className="h-8 w-8 rounded-full bg-[#DC9750] text-[#1E2640] flex items-center justify-center text-xs font-bold shrink-0">
            {getInitials(userInfo.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-white truncate">{userInfo.name}</div>
            <div className="text-[11px] text-slate-400 truncate">{userInfo.sub}</div>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground w-full max-w-full overflow-x-hidden">
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-0 h-screen no-print">{sidebar(false)}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/50 no-print" onClick={() => setMobileOpen(false)}>
          <div className="w-[260px] max-w-[82vw] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebar(true)}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Ultra-calm, uncluttered Topbar (max 2 controls on right!) */}
        <header className="h-16 sticky top-0 z-30 bg-surface border-b border-border px-5 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-surface-muted">
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-[15px] font-semibold text-foreground truncate">
              {userInfo.sub} Portal
            </span>
            <span className="stamp-demo hidden sm:inline-flex">Demo</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <select
              aria-label="Switch demo role"
              value={state.activeRole}
              onChange={(e) => {
                setRole(e.target.value as TmsRole);
                navigate('/tms');
              }}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="admin">View as Admin</option>
              <option value="teacher">View as Teacher</option>
              <option value="student">View as Student</option>
              <option value="parent">View as Parent</option>
            </select>

            <button
              onClick={() => {
                setSpinKey((k) => k + 1);
                setFullScreenMobile(false);
                setPhonePreviewOpen(true);
              }}
              className="h-9 px-3.5 rounded-lg bg-[#DC9750] hover:bg-[#BF7C36] text-[#1E2640] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Smartphone className="h-4 w-4" />
              <span className="hidden sm:inline">Mobile View</span>
            </button>
          </div>
        </header>

        {/* Generous breathable page canvas */}
        <main className="flex-1 w-full max-w-[1120px] mx-auto px-5 sm:px-8 py-8">
          <Outlet />
        </main>
      </div>

      {/* 3D Animated Mobile Preview Modal */}
      {phonePreviewOpen && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#111623]/80 backdrop-blur-sm',
            fullScreenMobile ? 'p-0' : 'p-0 sm:p-6'
          )}
          onClick={() => setPhonePreviewOpen(false)}
        >
          {!fullScreenMobile && (
            <div
              className="hidden sm:flex items-center gap-2 mb-3 bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5 text-xs text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-medium text-[#DC9750]">Mobile App Preview</span>
              <span className="opacity-40">·</span>
              <button onClick={() => setSpinKey((k) => k + 1)} className="px-2 py-0.5 rounded-full hover:bg-white/15">
                Replay
              </button>
              <button onClick={() => setFullScreenMobile(true)} className="px-2 py-0.5 rounded-full hover:bg-white/15">
                Full Screen
              </button>
              <button onClick={() => setPhonePreviewOpen(false)} className="px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 font-medium">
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
                : 'w-full h-full sm:w-[375px] sm:h-[750px] sm:max-h-[85vh] sm:rounded-[42px] sm:border-[10px] sm:border-[#0E1320] sm:ring-1 sm:ring-white/20 sm:shadow-2xl phone-spin-in relative'
            )}
          >
            {!fullScreenMobile && (
              <div className="hidden sm:flex absolute top-2 left-1/2 -translate-x-1/2 z-20 w-24 h-5 rounded-full bg-[#0E1320] pointer-events-none" />
            )}
            <TmsMobileApp onClose={() => setPhonePreviewOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};
