import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BellRing,
  BookOpenCheck,
  CalendarClock,
  CreditCard,
  FileCheck2,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { UserRole } from '@/types/domain';

const SCENARIOS = [
  {
    id: 1,
    title: '1. Attendance & Instant Parent Alert',
    steps: 'Teacher marks Aarav absent → Switch to Parent to see polite alert → Admin checks analytics.',
    role: 'teacher' as UserRole,
    path: '/teacher/attendance',
  },
  {
    id: 2,
    title: '2. Homework Assign → Submit → Grade',
    steps: 'Teacher assigns worksheet → Student submits → Teacher evaluates → Parent sees marks.',
    role: 'teacher' as UserRole,
    path: '/teacher/assignments',
  },
  {
    id: 3,
    title: '3. Fee Reminder → Demo Pay → Receipt',
    steps: 'Admin sends gentle reminder → Simulates UPI payment → Receipt appears for Parent.',
    role: 'admin' as UserRole,
    path: '/admin/fees',
  },
  {
    id: 4,
    title: '4. Exam Marks → Publish → Report Card',
    steps: 'Teacher enters marks & publishes → Student & Parent open printable Report Card.',
    role: 'teacher' as UserRole,
    path: '/teacher/exams',
  },
  {
    id: 5,
    title: '5. Missed Class Recovery & Quiz',
    steps: 'Absent student opens Catch Up Learning → Watches sample lecture → Completes revision quiz.',
    role: 'student' as UserRole,
    path: '/student/recordings',
  },
  {
    id: 6,
    title: '6. Timetable Change Broadcast',
    steps: 'Admin reschedules a class → Affected teacher, students & parents get live alerts.',
    role: 'admin' as UserRole,
    path: '/admin/timetable',
  },
];

export const DemoControlDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const {
    state,
    loginAsRole,
    resetDemoData,
    triggerDemoAbsence,
    triggerDemoFeeReminder,
    triggerDemoAssignment,
    triggerDemoPublishMarks,
    triggerDemoPayment,
    triggerDemoRecording,
  } = useApp();
  const navigate = useNavigate();

  if (!open) return null;

  const go = (role: UserRole, path: string) => {
    loginAsRole(role);
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/50 backdrop-blur-[1px]" onClick={onClose}>
      <div
        className="w-full max-w-md bg-surface border-l border-border h-full flex flex-col shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-navy text-white px-5 py-4 border-b-2 border-gold flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-gold" />
              <h3 className="font-display text-lg font-semibold">Demo Console</h3>
            </div>
            <p className="text-[11px] text-white/75 mt-0.5 font-mono">SAHAVIA × B.S. ACADEMY · WALKTHROUGH</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md text-white/70 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Role Switcher */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
              Instant Role Switcher
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((role) => {
                const active = state.session?.role === role;
                return (
                  <button
                    key={role}
                    onClick={() => go(role, `/${role}`)}
                    className={`px-3 py-2.5 rounded-md border text-left transition-colors ${
                      active
                        ? 'border-navy bg-navy text-white dark:border-gold dark:bg-gold dark:text-navy-950'
                        : 'border-border bg-surface hover:bg-surface-muted text-foreground'
                    }`}
                  >
                    <div className="text-xs font-semibold capitalize">{role}</div>
                    <div className={`text-[10px] truncate ${active ? 'opacity-80' : 'text-muted-foreground'}`}>
                      {role === 'admin'
                        ? 'Dr. Vikramjit Rana'
                        : role === 'teacher'
                          ? 'Ashish Rathi'
                          : role === 'student'
                            ? 'Aarav Gupta (12-COM)'
                            : 'Sunita Gupta (Parent)'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instant Event Triggers */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
              One-Click Event Triggers
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="justify-start h-auto py-2" onClick={() => triggerDemoAbsence('stu-12com-18')}>
                <ShieldAlert className="h-3.5 w-3.5 text-red-600 shrink-0" />
                <span className="truncate">Mark Aarav Absent</span>
              </Button>
              <Button variant="outline" size="sm" className="justify-start h-auto py-2" onClick={() => triggerDemoFeeReminder('stu-12com-18')}>
                <BellRing className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                <span className="truncate">Send Fee Reminder</span>
              </Button>
              <Button variant="outline" size="sm" className="justify-start h-auto py-2" onClick={triggerDemoAssignment}>
                <BookOpenCheck className="h-3.5 w-3.5 text-navy dark:text-gold shrink-0" />
                <span className="truncate">Post Assignment</span>
              </Button>
              <Button variant="outline" size="sm" className="justify-start h-auto py-2" onClick={triggerDemoPublishMarks}>
                <FileCheck2 className="h-3.5 w-3.5 text-burgundy shrink-0" />
                <span className="truncate">Publish Draft Exam</span>
              </Button>
              <Button variant="outline" size="sm" className="justify-start h-auto py-2" onClick={triggerDemoPayment}>
                <CreditCard className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                <span className="truncate">Simulate Fee Pay</span>
              </Button>
              <Button variant="outline" size="sm" className="justify-start h-auto py-2" onClick={triggerDemoRecording}>
                <PlayCircle className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                <span className="truncate">Link Sample Video</span>
              </Button>
            </div>
          </div>

          {/* 6 Guided Demo Scenarios */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
              Guided Director Walkthrough (6 Scenarios)
            </div>
            <div className="space-y-2">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => go(sc.role, sc.path)}
                  className="w-full text-left p-3 rounded-md border border-border bg-surface-muted/40 hover:bg-surface-muted hover:border-navy/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">{sc.title}</span>
                    <Badge tone="navy" className="capitalize">{sc.role}</Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{sc.steps}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Live State Snapshot */}
          <div className="rounded-md border border-border bg-surface-muted/50 p-3 text-xs space-y-1">
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-emerald-700" /> Shared Demo Dataset Snapshot
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-muted-foreground pt-1 tabular-nums">
              <span>Students: <strong className="text-foreground">{state.students.length}</strong></span>
              <span>Teachers: <strong className="text-foreground">{state.teachers.length}</strong></span>
              <span>Batches: <strong className="text-foreground">{state.batches.length}</strong></span>
              <span>Notifications: <strong className="text-foreground">{state.notifications.length}</strong></span>
              <span>Invoices: <strong className="text-foreground">{state.feeInvoices.length}</strong></span>
              <span>Audit Logs: <strong className="text-foreground">{state.auditLogs.length}</strong></span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border bg-surface-muted/40 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" /> Demo persisted locally
          </div>
          <Button variant="danger" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset All Data
          </Button>
        </div>
      </div>
    </div>
  );
};
