import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CreditCard,
  GraduationCap,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { UserRole } from '@/types/domain';

const NAV_BY_ROLE: Record<UserRole, { label: string; path: string; section: string }[]> = {
  admin: [
    { label: 'Executive Dashboard', path: '/admin', section: 'Pages' },
    { label: 'Student Directory (120)', path: '/admin/students', section: 'Pages' },
    { label: 'Faculty & Teachers (12)', path: '/admin/teachers', section: 'Pages' },
    { label: 'Batches & Rooms (6)', path: '/admin/batches', section: 'Pages' },
    { label: 'Timetable & Conflicts', path: '/admin/timetable', section: 'Pages' },
    { label: 'Attendance Engine & Biometric', path: '/admin/attendance', section: 'Pages' },
    { label: 'Fees & Financial Automation', path: '/admin/fees', section: 'Pages' },
    { label: 'Academics & Exams', path: '/admin/academics', section: 'Pages' },
    { label: 'Syllabus Progress', path: '/admin/syllabus', section: 'Pages' },
    { label: 'Communication Centre', path: '/admin/communication', section: 'Pages' },
    { label: 'Reports & CSV/PDF Exports', path: '/admin/reports', section: 'Pages' },
    { label: 'Academic Radar (Suggestions)', path: '/admin/insights', section: 'Pages' },
    { label: 'Academic Calendar', path: '/admin/calendar', section: 'Pages' },
  ],
  teacher: [
    { label: 'Teacher Workspace', path: '/teacher', section: 'Pages' },
    { label: 'Attendance & QR Engine', path: '/teacher/attendance', section: 'Pages' },
    { label: 'Assignments & Grading', path: '/teacher/assignments', section: 'Pages' },
    { label: 'Exams & Marks Entry', path: '/teacher/exams', section: 'Pages' },
    { label: 'Student Performance', path: '/teacher/performance', section: 'Pages' },
    { label: 'Syllabus Tracker', path: '/teacher/syllabus', section: 'Pages' },
    { label: 'Live Classes', path: '/teacher/live-classes', section: 'Pages' },
    { label: 'Recorded Lectures', path: '/teacher/recordings', section: 'Pages' },
    { label: 'Study Material Library', path: '/teacher/materials', section: 'Pages' },
    { label: 'Parent Messages & Leave', path: '/teacher/messages', section: 'Pages' },
    { label: 'Announcements', path: '/teacher/announcements', section: 'Pages' },
  ],
  student: [
    { label: 'Student Dashboard', path: '/student', section: 'Pages' },
    { label: 'My Classes & Syllabus', path: '/student/classes', section: 'Pages' },
    { label: 'Timetable', path: '/student/timetable', section: 'Pages' },
    { label: 'Attendance & QR Check-In', path: '/student/attendance', section: 'Pages' },
    { label: 'Assignments', path: '/student/assignments', section: 'Pages' },
    { label: 'Study Material', path: '/student/materials', section: 'Pages' },
    { label: 'Live Classes', path: '/student/live-classes', section: 'Pages' },
    { label: 'Catch Up Learning (Recordings)', path: '/student/recordings', section: 'Pages' },
    { label: 'Examinations & Report Card', path: '/student/exams', section: 'Pages' },
    { label: 'Fees & Receipts', path: '/student/fees', section: 'Pages' },
    { label: 'Announcements', path: '/student/announcements', section: 'Pages' },
  ],
  parent: [
    { label: 'Parent Dashboard', path: '/parent', section: 'Pages' },
    { label: 'Attendance & Leave Requests', path: '/parent/attendance', section: 'Pages' },
    { label: 'Marks, Growth & Catch-Up', path: '/parent/academics', section: 'Pages' },
    { label: 'Fees, Dues & Receipts', path: '/parent/fees', section: 'Pages' },
    { label: 'Messages with Teachers', path: '/parent/messages', section: 'Pages' },
    { label: 'Announcements', path: '/parent/announcements', section: 'Pages' },
    { label: 'Academic Calendar', path: '/parent/calendar', section: 'Pages' },
  ],
};

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { state, loginAsRole } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const role = state.session?.role || 'admin';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: { id: string; title: string; subtitle: string; icon: React.ReactNode; onSelect: () => void }[] = [];

    NAV_BY_ROLE[role].forEach((n) => {
      if (!q || n.label.toLowerCase().includes(q)) {
        items.push({
          id: `nav-${n.path}`,
          title: n.label,
          subtitle: 'Navigate',
          icon: <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />,
          onSelect: () => { navigate(n.path); onClose(); },
        });
      }
    });

    if (role === 'admin' || role === 'teacher') {
      state.students
        .filter((s) => !q || s.fullName.toLowerCase().includes(q) || s.admissionNo.toLowerCase().includes(q))
        .slice(0, q ? 6 : 2)
        .forEach((s) => {
          const b = state.batches.find((x) => x.id === s.batchId);
          items.push({
            id: `stu-${s.id}`,
            title: s.fullName,
            subtitle: `${s.admissionNo} · ${b?.code || ''}`,
            icon: <GraduationCap className="h-3.5 w-3.5 text-navy dark:text-gold" />,
            onSelect: () => { navigate(role === 'admin' ? '/admin/students' : '/teacher/performance'); onClose(); },
          });
        });
    }

    if (role === 'admin') {
      state.teachers
        .filter((t) => q && (t.fullName.toLowerCase().includes(q) || t.department.toLowerCase().includes(q)))
        .slice(0, 4)
        .forEach((t) => {
          items.push({
            id: `tch-${t.id}`,
            title: t.fullName,
            subtitle: `Faculty · ${t.department}`,
            icon: <Users className="h-3.5 w-3.5 text-burgundy" />,
            onSelect: () => { navigate('/admin/teachers'); onClose(); },
          });
        });
    }

    (['admin', 'teacher', 'student', 'parent'] as UserRole[]).forEach((r) => {
      if (!q || `switch ${r}`.includes(q) || r.includes(q)) {
        items.push({
          id: `role-${r}`,
          title: `Switch to ${r.charAt(0).toUpperCase() + r.slice(1)} Portal`,
          subtitle: 'Instant Demo Role Switch',
          icon: <BookOpen className="h-3.5 w-3.5 text-gold-600" />,
          onSelect: () => { loginAsRole(r); navigate(`/${r}`); onClose(); },
        });
      }
    });

    return items.slice(0, 12);
  }, [query, role, state.students, state.teachers, state.batches, navigate, loginAsRole, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-950/55 backdrop-blur-[2px] flex items-start justify-center pt-[14vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-surface shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, students, faculty, or switch role..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">No matching results found.</div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                onClick={item.onSelect}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md hover:bg-surface-muted text-left transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{item.title}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{item.subtitle}</div>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">Open</span>
              </button>
            ))
          )}
        </div>
        <div className="px-4 py-2 border-t border-border bg-surface-muted/40 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="h-3 w-3" /> <Calendar className="h-3 w-3" /> Role-scoped search
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
