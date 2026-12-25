import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Layers,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  PlaySquare,
  Radio,
  Radar,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { LiveIstClock, SahaviaMark } from '@/components/shared/StudioPrimitives';
import { Button } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { UserRole } from '@/types/domain';
import { cn, getInitials } from '@/lib/utils';
import { CommandPalette } from './CommandPalette';
import { NotificationDrawer } from './NotificationDrawer';
import { DemoControlDrawer } from './DemoControlDrawer';

interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  end?: boolean;
}

const ROLE_NAV: Record<UserRole, { group: string; items: NavItem[] }[]> = {
  admin: [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
        { label: 'Academic Radar', to: '/admin/insights', icon: Radar },
        { label: 'Reports & Export', to: '/admin/reports', icon: BarChart3 },
      ],
    },
    {
      group: 'Operations',
      items: [
        { label: 'Students', to: '/admin/students', icon: GraduationCap },
        { label: 'Teachers', to: '/admin/teachers', icon: Users },
        { label: 'Batches & Rooms', to: '/admin/batches', icon: Layers },
        { label: 'Timetable', to: '/admin/timetable', icon: CalendarDays },
        { label: 'Attendance', to: '/admin/attendance', icon: ClipboardCheck },
      ],
    },
    {
      group: 'Academics & Finance',
      items: [
        { label: 'Fee Management', to: '/admin/fees', icon: CreditCard },
        { label: 'Exams & Academics', to: '/admin/academics', icon: FileSpreadsheet },
        { label: 'Syllabus Progress', to: '/admin/syllabus', icon: BookOpen },
        { label: 'Live Classes', to: '/admin/live-classes', icon: Radio },
        { label: 'Recordings', to: '/admin/recordings', icon: PlaySquare },
      ],
    },
    {
      group: 'Communication',
      items: [
        { label: 'Comms Centre', to: '/admin/communication', icon: Megaphone },
        { label: 'Academic Calendar', to: '/admin/calendar', icon: Calendar },
        { label: 'Settings', to: '/admin/settings', icon: Settings },
      ],
    },
  ],
  teacher: [
    {
      group: 'Workspace',
      items: [
        { label: 'Dashboard', to: '/teacher', icon: LayoutDashboard, end: true },
        { label: 'Attendance & QR', to: '/teacher/attendance', icon: ClipboardCheck },
        { label: 'Assignments', to: '/teacher/assignments', icon: BookOpen },
        { label: 'Exams & Marks', to: '/teacher/exams', icon: FileSpreadsheet },
        { label: 'Student Analytics', to: '/teacher/performance', icon: BarChart3 },
      ],
    },
    {
      group: 'Teaching & Content',
      items: [
        { label: 'Syllabus Tracker', to: '/teacher/syllabus', icon: Layers },
        { label: 'Live Classes', to: '/teacher/live-classes', icon: Radio },
        { label: 'Recordings', to: '/teacher/recordings', icon: PlaySquare },
        { label: 'Study Material', to: '/teacher/materials', icon: FolderOpen },
      ],
    },
    {
      group: 'Connect',
      items: [
        { label: 'Messages & Leave', to: '/teacher/messages', icon: MessageSquare },
        { label: 'Announcements', to: '/teacher/announcements', icon: Megaphone },
        { label: 'Calendar', to: '/teacher/calendar', icon: Calendar },
        { label: 'Settings', to: '/teacher/settings', icon: Settings },
      ],
    },
  ],
  student: [
    {
      group: 'Learning',
      items: [
        { label: 'Dashboard', to: '/student', icon: LayoutDashboard, end: true },
        { label: 'My Classes', to: '/student/classes', icon: Layers },
        { label: 'Timetable', to: '/student/timetable', icon: CalendarDays },
        { label: 'Attendance', to: '/student/attendance', icon: UserCheck },
        { label: 'Assignments', to: '/student/assignments', icon: BookOpen },
      ],
    },
    {
      group: 'Media & Exams',
      items: [
        { label: 'Study Material', to: '/student/materials', icon: FolderOpen },
        { label: 'Live Classes', to: '/student/live-classes', icon: Radio },
        { label: 'Catch Up Learning', to: '/student/recordings', icon: PlaySquare },
        { label: 'Exams & Results', to: '/student/exams', icon: FileSpreadsheet },
      ],
    },
    {
      group: 'Account',
      items: [
        { label: 'Fees & Receipts', to: '/student/fees', icon: CreditCard },
        { label: 'Announcements', to: '/student/announcements', icon: Megaphone },
        { label: 'Calendar', to: '/student/calendar', icon: Calendar },
        { label: 'My Profile', to: '/student/settings', icon: Settings },
      ],
    },
  ],
  parent: [
    {
      group: 'Ward Overview',
      items: [
        { label: 'Dashboard', to: '/parent', icon: LayoutDashboard, end: true },
        { label: 'Attendance & Leave', to: '/parent/attendance', icon: ClipboardCheck },
        { label: 'Marks & Progress', to: '/parent/academics', icon: BarChart3 },
        { label: 'Fees & Receipts', to: '/parent/fees', icon: CreditCard },
      ],
    },
    {
      group: 'Communication',
      items: [
        { label: 'Teacher Messages', to: '/parent/messages', icon: MessageSquare },
        { label: 'Announcements', to: '/parent/announcements', icon: Megaphone },
        { label: 'Calendar', to: '/parent/calendar', icon: Calendar },
        { label: 'Settings', to: '/parent/settings', icon: Settings },
      ],
    },
  ],
};

export const AppShell: React.FC = () => {
  const { state, loginAsRole, logout, toggleDarkMode, getUnreadCount } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const session = state.session;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!session) return null;

  const navGroups = ROLE_NAV[session.role];
  const unread = getUnreadCount();

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#1E2640] text-slate-200 border-r border-white/10">
      {/* Brand Header */}
      <div className="h-14 px-3.5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <BrandLogo
          size="sm"
          inverted
          showText={!collapsed || isMobile}
          subtitle="Campus Portal · AY 26–27"
        />
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="p-1 rounded hover:bg-white/10 text-slate-400">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white hidden lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400/80">
                {group.group}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13.5px] font-medium transition-colors',
                        isActive
                          ? 'rail-link-active bg-white/[0.12] text-white font-semibold'
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
                        collapsed && !isMobile && 'justify-center px-2'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom User Card & Sahavia Credit */}
      <div className="p-2.5 border-t border-white/10 shrink-0 space-y-2">
        <div className={cn('flex items-center gap-2.5 p-2 rounded-md bg-white/[0.06]', collapsed && !isMobile && 'justify-center')}>
          <div className="h-8 w-8 rounded-full bg-gold text-navy-950 flex items-center justify-center text-xs font-bold shrink-0">
            {getInitials(session.name)}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">{session.name}</div>
              <div className="text-[11px] text-slate-400 capitalize truncate">{session.role} Portal</div>
            </div>
          )}
          {(!collapsed || isMobile) && (
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-red-300 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {(!collapsed || isMobile) && (
          <div className="px-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <SahaviaMark className="text-slate-300" />
              <span>Sahavia Campus OS</span>
            </span>
            <span>v1.0</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground w-full max-w-full overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 sticky top-0 h-screen no-print',
          collapsed ? 'w-[68px]' : 'w-[244px]'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-navy-950/50 no-print" onClick={() => setMobileOpen(false)}>
          <div className="w-[260px] max-w-[82vw] h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="h-14 sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-border px-3 sm:px-6 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md hover:bg-surface-muted text-foreground"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2 h-8 px-3 rounded-md border border-border bg-surface-muted/50 hover:bg-surface-muted text-xs text-muted-foreground transition-colors w-52 md:w-64"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate flex-1 text-left">Search campus...</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-surface border border-border font-mono">⌘K</kbd>
            </button>

            <span className="hidden md:inline-flex items-center stamp-demo">
              Demo Mode
            </span>
            <button
              onClick={() => navigate('/tms')}
              className="hidden md:inline-flex h-7 px-2.5 rounded-md border border-gold/50 bg-gold-50 hover:bg-gold-100 text-gold-700 text-xs font-semibold items-center transition-colors"
              title="Open Tuition Mode (TMS) — 100 students, Classes 11–12"
            >
              Switch to TMS
            </button>
            <LiveIstClock className="hidden xl:inline-flex border-l border-border pl-2.5" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Instant Role Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-surface-muted border border-border rounded-md p-0.5">
              {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    loginAsRole(role);
                    navigate(`/${role}`);
                  }}
                  className={cn(
                    'px-2.5 py-1 text-[11px] font-medium rounded capitalize transition-colors',
                    session.role === role
                      ? 'bg-surface text-navy dark:text-gold shadow-subtle border border-border/80 font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {role}
                </button>
              ))}
            </div>

            <Button variant="gold" size="sm" onClick={() => setDemoOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Demo Console</span>
            </Button>

            <button
              onClick={toggleDarkMode}
              className="h-8 w-8 rounded-md border border-border bg-surface hover:bg-surface-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Toggle dark mode"
            >
              {state.darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              onClick={() => setNotifOpen(true)}
              className="relative h-8 w-8 rounded-md border border-border bg-surface hover:bg-surface-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Open notifications"
            >
              <Bell className="h-3.5 w-3.5" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-burgundy text-white text-[9px] font-semibold flex items-center justify-center tabular-nums">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Subtle Mobile Role Strip */}
        <div className="sm:hidden border-b border-border bg-surface px-3 py-1.5 flex items-center justify-between gap-2 no-print overflow-x-auto">
          <div className="flex items-center gap-1">
            {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((role) => (
              <button
                key={role}
                onClick={() => {
                  loginAsRole(role);
                  navigate(`/${role}`);
                }}
                className={cn(
                  'px-2 py-1 text-[11px] rounded capitalize',
                  session.role === role ? 'bg-navy text-white font-medium' : 'text-muted-foreground'
                )}
              >
                {role}
              </button>
            ))}
          </div>
          <span className="stamp-demo text-[9px]">DEMO</span>
        </div>

        {/* Page Body */}
        <main key={location.pathname} className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 reveal-up">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
      <DemoControlDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};
