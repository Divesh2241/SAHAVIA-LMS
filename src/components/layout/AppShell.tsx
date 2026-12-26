import React, { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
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
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { SahaviaMark } from '@/components/shared/StudioPrimitives';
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
      group: 'Updates',
      items: [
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
    <div className="flex flex-col h-full bg-[#181817] text-white/80 border-r border-[#2A2927]">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <BrandLogo
          size="sm"
          inverted
          showText={!collapsed || isMobile}
          subtitle="UMS · AY 2026–27"
        />
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="p-1 rounded-[3px] hover:bg-white/10 text-white/50">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1 rounded-[3px] hover:bg-white/10 text-white/50 hover:text-white hidden lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group}>
            {(!collapsed || isMobile) && (
              <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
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
                        'flex items-center gap-2.5 px-3 py-2 rounded-[3px] text-[13px] font-medium transition-colors',
                        isActive
                          ? 'rail-link-active bg-white/[0.08] text-white'
                          : 'text-white/65 hover:bg-white/[0.04] hover:text-white',
                        collapsed && !isMobile && 'justify-center px-2'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 opacity-85" />
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Actions & Profile */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2.5">
        {(!collapsed || isMobile) && (
          <button
            onClick={() => navigate('/tms')}
            className="w-full h-8 px-3 rounded-[3px] border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-[11.5px] font-medium text-white/85 flex items-center justify-between transition-colors"
            title="Switch to Tuition Mode (TMS)"
          >
            <span>Switch to TMS Mode</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#D98C60]" />
          </button>
        )}

        <div className={cn('flex items-center gap-2.5 p-2 rounded-[3px] bg-white/[0.04]', collapsed && !isMobile && 'justify-center')}>
          <div className="h-8 w-8 rounded-[3px] bg-[#C87143] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
            {getInitials(session.name)}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-medium text-white truncate">{session.name}</div>
              <div className="text-[10.5px] text-white/45 capitalize truncate">{session.role} Portal</div>
            </div>
          )}
          {(!collapsed || isMobile) && (
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 rounded-[3px] hover:bg-white/10 text-white/45 hover:text-white transition-colors"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {(!collapsed || isMobile) && (
          <div className="px-1.5 flex items-center justify-between text-[10.5px] text-white/40">
            <span className="inline-flex items-center gap-1.5">
              <SahaviaMark />
              <span>Sahavia Campus OS</span>
            </span>
            <span>Demo</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground w-full max-w-full overflow-x-clip">
      {/* Desktop Fixed Sidebar (never clips or leaves bottom gap on scroll) */}
      <aside
        className={cn(
          'hidden lg:block fixed inset-y-0 left-0 z-40 transition-[width] duration-200 no-print',
          collapsed ? 'w-[68px]' : 'w-[244px]'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/60 no-print" onClick={() => setMobileOpen(false)}>
          <div className="w-[260px] max-w-[82vw] h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className={cn('min-h-screen min-w-0 flex flex-col transition-[padding] duration-200', collapsed ? 'lg:pl-[68px]' : 'lg:pl-[244px]')}>
        {/* Clean Uncluttered Mobile-Safe Architectural Topbar */}
        <header className="h-14 sm:h-16 sticky top-0 z-30 bg-[#F3EFE8] dark:bg-[#1A1A19] border-b border-border px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-4 no-print min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 -ml-1 rounded-[3px] hover:bg-surface-muted text-foreground shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2.5 h-9 px-3.5 rounded-[3px] border border-stonebg-400 dark:border-border bg-white dark:bg-surface hover:border-ink/40 text-[13px] text-muted-foreground transition-colors w-52 md:w-72"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate flex-1 text-left">Search campus...</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded-[2px] bg-surface-muted border border-border font-mono">⌘K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <select
              aria-label="Switch UMS role"
              value={session.role}
              onChange={(e) => {
                const role = e.target.value as UserRole;
                loginAsRole(role);
                navigate(`/${role}`);
              }}
              className="h-8 sm:h-9 rounded-[3px] border border-stonebg-400 dark:border-border bg-white dark:bg-surface px-2 sm:px-3 text-[12px] sm:text-[12.5px] font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-copper max-w-[100px] sm:max-w-none"
            >
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>

            <Button variant="primary" size="sm" className="h-8 sm:h-9 px-2.5 sm:px-3.5" onClick={() => setDemoOpen(true)} aria-label="Demo Console">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Demo Console</span>
            </Button>

            <button
              onClick={toggleDarkMode}
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-[3px] border border-stonebg-400 dark:border-border bg-white dark:bg-surface hover:bg-surface-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
              aria-label="Toggle dark mode"
            >
              {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={() => setNotifOpen(true)}
              className="relative h-8 w-8 sm:h-9 sm:w-9 rounded-[3px] border border-stonebg-400 dark:border-border bg-white dark:bg-surface hover:bg-surface-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
              aria-label="Open notifications"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-[2px] bg-copper text-white text-[9px] font-semibold flex items-center justify-center tabular-nums">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main key={location.pathname} className="flex-1 w-full max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 min-w-0 reveal-up">
          <ErrorBoundary scope="ums">
            <Suspense fallback={<div className="py-12 text-center text-[13px] text-muted-foreground">Loading...</div>}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
      <DemoControlDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};
