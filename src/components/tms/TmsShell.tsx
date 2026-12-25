import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  IndianRupee,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  RotateCcw,
  Smartphone,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { SahaviaMark } from '@/components/shared/StudioPrimitives';
import { TmsMobileApp } from '@/components/tms/TmsMobileApp';
import { useTms } from '@/store/TmsContext';
import { useApp } from '@/store/AppContext';
import { TmsRole } from '@/data/tmsSeed';
import { cn, getInitials } from '@/lib/utils';

const TMS_NAV: Record<TmsRole, { label: string; to: string; icon: React.FC<{ className?: string }>; end?: boolean }[]> = {
  admin: [
    { label: 'Dashboard', to: '/tms', icon: LayoutDashboard, end: true },
    { label: 'Attendance & Time', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees Aayi', to: '/tms/fees', icon: IndianRupee },
    { label: 'Students (100)', to: '/tms/students', icon: Users },
    { label: 'HW, Marks & Video', to: '/tms/academics', icon: Video },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  teacher: [
    { label: 'Dashboard', to: '/tms', icon: LayoutDashboard, end: true },
    { label: 'Mark Attendance', to: '/tms/attendance', icon: CalendarCheck },
    { label: 'Fees Column', to: '/tms/fees', icon: IndianRupee },
    { label: 'HW, Marks & Video', to: '/tms/academics', icon: Video },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  student: [
    { label: 'My Dashboard', to: '/tms', icon: LayoutDashboard, end: true },
    { label: 'HW, Marks & Video', to: '/tms/academics', icon: BookOpen },
    { label: 'Notices & Leave', to: '/tms/notices', icon: Bell },
  ],
  parent: [
    { label: 'Ward Dashboard', to: '/tms', icon: LayoutDashboard, end: true },
    { label: 'Fees & Receipts', to: '/tms/fees', icon: IndianRupee },
    { label: 'HW, Marks & Video', to: '/tms/academics', icon: BookOpen },
    { label: 'Leave & Notices', to: '/tms/notices', icon: Bell },
  ],
};

const ROLE_LABELS: Record<TmsRole, { name: string; sub: string }> = {
  admin: { name: 'B.S. Academy Owner', sub: 'Admin · Tuition Mode' },
  teacher: { name: 'Ashish Rathi', sub: 'Faculty · Class 12-COM' },
  student: { name: 'Aarav Gupta', sub: 'Class 12-COM · Roll #18' },
  parent: { name: 'Sunita Gupta', sub: 'Parent of Aarav Gupta' },
};

export const TmsShell: React.FC = () => {
  const { state, setRole, resetTms } = useTms();
  const { loginAsRole } = useApp();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [phonePreviewOpen, setPhonePreviewOpen] = useState(false);
  const [spinKey, setSpinKey] = useState(0);
  const [fullScreenMobile, setFullScreenMobile] = useState(false);

  const navItems = TMS_NAV[state.activeRole];
  const userInfo = ROLE_LABELS[state.activeRole];

  const sidebar = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#171C26] text-slate-200 border-r border-white/10">
      <div className="h-14 px-3.5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <BrandLogo size="sm" inverted subtitle="TMS · Classes 11–12" />
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Mode Badge inside Sidebar */}
      <div className="px-3 pt-3 pb-1">
        <button
          onClick={() => navigate('/login')}
          className="w-full px-3 py-2 rounded-md bg-white/[0.06] hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs transition-colors"
        >
          <span className="inline-flex items-center gap-2 font-medium text-white">
            <Layers className="h-3.5 w-3.5 text-gold" />
            Tuition Mode (TMS)
          </span>
          <span className="text-[11px] text-slate-400">Switch</span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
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
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'rail-link-active bg-white/[0.12] text-white font-semibold'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-2.5 border-t border-white/10 shrink-0 space-y-2">
        <div className="flex items-center gap-2.5 p-2 rounded-md bg-white/[0.06]">
          <div className="h-8 w-8 rounded-full bg-gold text-navy-950 flex items-center justify-center text-xs font-bold shrink-0">
            {getInitials(userInfo.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">{userInfo.name}</div>
            <div className="text-[11px] text-slate-400 truncate">{userInfo.sub}</div>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"
            title="Switch Edition / Sign Out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="px-2 flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <SahaviaMark className="text-slate-300" /> Sahavia TMS
          </span>
          <span>{state.students.length} students</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground w-full max-w-full overflow-x-hidden">
      <aside className="hidden lg:block w-[238px] shrink-0 sticky top-0 h-screen no-print">{sidebar(false)}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/50 no-print" onClick={() => setMobileOpen(false)}>
          <div className="w-[258px] max-w-[82vw] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebar(true)}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 sticky top-0 z-30 bg-surface border-b border-border px-3 sm:px-6 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded hover:bg-surface-muted">
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-display font-bold text-sm text-foreground hidden sm:inline truncate">
              B.S. Academy — Tuition Mode
            </span>
            <span className="stamp-demo">Demo</span>
            {/* Suite Switcher */}
            <div className="hidden md:flex items-center gap-0.5 ml-2 bg-surface-muted border border-border rounded-md p-0.5 text-[11px]">
              <button className="px-2 py-0.5 rounded bg-navy text-white font-semibold">TMS</button>
              <button onClick={() => { loginAsRole(state.activeRole); navigate(`/${state.activeRole}`); }} className="px-2 py-0.5 rounded text-muted-foreground hover:text-foreground">UMS</button>
              <button onClick={() => { loginAsRole(state.activeRole); navigate(`/${state.activeRole}`); }} className="px-2 py-0.5 rounded text-muted-foreground hover:text-foreground">SMS</button>
              <button onClick={() => navigate('/login')} className="px-2 py-0.5 rounded text-muted-foreground hover:text-foreground">CMS</button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-0.5 bg-surface-muted border border-border rounded-md p-0.5">
              {(['admin', 'teacher', 'student', 'parent'] as TmsRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRole(r);
                    navigate('/tms');
                  }}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded capitalize transition-colors',
                    state.activeRole === r
                      ? 'bg-surface text-foreground shadow-subtle border border-border font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setSpinKey((k) => k + 1);
                setFullScreenMobile(false);
                setPhonePreviewOpen(true);
              }}
              className="h-8 px-2.5 rounded-md bg-[#7A1648] hover:bg-[#5F1038] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-subtle transition-colors"
              title="Open animated interactive Mobile App View"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mobile View</span>
            </button>
            <button
              onClick={resetTms}
              className="h-8 px-2.5 rounded-md border border-border bg-surface hover:bg-surface-muted text-xs font-medium inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              title="Reset 100-student demo"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </header>

        {/* Mobile Role Switch Strip */}
        <div className="sm:hidden border-b border-border bg-surface px-3 py-1.5 flex items-center justify-between gap-2 no-print overflow-x-auto">
          <div className="flex gap-1">
            {(['admin', 'teacher', 'student', 'parent'] as TmsRole[]).map((r) => (
              <button
                key={r}
                onClick={() => { setRole(r); navigate('/tms'); }}
                className={cn('px-2 py-1 text-xs rounded capitalize', state.activeRole === r ? 'bg-navy text-white font-semibold' : 'text-muted-foreground')}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>

      {/* 3D Animated Mobile App Preview Overlay (Bezel on Desktop, Fullscreen on Phone!) */}
      {phonePreviewOpen && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0E1218]/80 backdrop-blur-sm',
            fullScreenMobile ? 'p-0' : 'p-0 sm:p-6'
          )}
          onClick={() => setPhonePreviewOpen(false)}
        >
          {/* Floating Desktop Controls */}
          {!fullScreenMobile && (
            <div
              className="hidden sm:flex items-center gap-2 mb-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3 py-1.5 text-xs text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-semibold text-[#DAA12E]">Live Mobile App Preview</span>
              <span className="opacity-40">|</span>
              <button
                onClick={() => setSpinKey((k) => k + 1)}
                className="px-2 py-0.5 rounded-full hover:bg-white/15 inline-flex items-center gap-1"
              >
                <RotateCcw className="h-3 w-3" /> Replay Spin
              </button>
              <button
                onClick={() => setFullScreenMobile(true)}
                className="px-2 py-0.5 rounded-full hover:bg-white/15"
              >
                Full Screen
              </button>
              <button
                onClick={() => setPhonePreviewOpen(false)}
                className="px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 font-semibold"
              >
                Exit
              </button>
            </div>
          )}

          {/* Phone Frame (edge-to-edge on small screens or fullscreen mode!) */}
          <div
            key={spinKey}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'overflow-hidden flex flex-col',
              fullScreenMobile
                ? 'w-full h-full rounded-none border-0'
                : 'w-full h-full sm:w-[375px] sm:h-[760px] sm:max-h-[86vh] sm:rounded-[44px] sm:border-[10px] sm:border-[#0B0E14] sm:ring-1 sm:ring-white/25 sm:shadow-[0_32px_80px_rgba(0,0,0,0.6)] phone-spin-in relative'
            )}
          >
            {/* Dynamic Island Notch (desktop bezel only) */}
            {!fullScreenMobile && (
              <div className="hidden sm:flex absolute top-2 left-1/2 -translate-x-1/2 z-20 w-24 h-5 rounded-full bg-[#0B0E14] items-center justify-end pr-2 pointer-events-none">
                <span className="h-2 w-2 rounded-full bg-[#1C2433] border border-white/10" />
              </div>
            )}
            <TmsMobileApp onClose={() => setPhonePreviewOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};
