import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { TmsShell } from '@/components/tms/TmsShell';
import { useApp } from '@/store/AppContext';

// Lazy-loaded route chunks for fast initial load & scalable bundle growth
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const TmsMobileApp = lazy(() => import('@/components/tms/TmsMobileApp').then((m) => ({ default: m.TmsMobileApp })));
const SellbirdDashboard = lazy(() => import('@/pages/sellbird/SellbirdDashboard').then((m) => ({ default: m.SellbirdDashboard })));

// TMS (Tuition Management System — 100 students, Classes 11–12)
const TmsDashboardPage = lazy(() => import('@/pages/tms/TmsDashboardPage').then((m) => ({ default: m.TmsDashboardPage })));
const TmsTimetablePage = lazy(() => import('@/pages/tms/TmsTimetablePage').then((m) => ({ default: m.TmsTimetablePage })));
const TmsAttendancePage = lazy(() => import('@/pages/tms/TmsAttendancePage').then((m) => ({ default: m.TmsAttendancePage })));
const TmsFeesPage = lazy(() => import('@/pages/tms/TmsFeesPage').then((m) => ({ default: m.TmsFeesPage })));
const TmsStudentsPage = lazy(() => import('@/pages/tms/TmsStudentsPage').then((m) => ({ default: m.TmsStudentsPage })));
const TmsAcademicsPage = lazy(() => import('@/pages/tms/TmsAcademicsPage').then((m) => ({ default: m.TmsAcademicsPage })));
const TmsNoticesLeavePage = lazy(() => import('@/pages/tms/TmsNoticesLeavePage').then((m) => ({ default: m.TmsNoticesLeavePage })));

// Admin pages (UMS / SMS)
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const StudentsPage = lazy(() => import('@/pages/admin/StudentsPage').then((m) => ({ default: m.StudentsPage })));
const TeachersPage = lazy(() => import('@/pages/admin/TeachersPage').then((m) => ({ default: m.TeachersPage })));
const BatchesPage = lazy(() => import('@/pages/admin/BatchesPage').then((m) => ({ default: m.BatchesPage })));
const TimetablePage = lazy(() => import('@/pages/admin/TimetablePage').then((m) => ({ default: m.TimetablePage })));
const FeesPage = lazy(() => import('@/pages/admin/FeesPage').then((m) => ({ default: m.FeesPage })));
const AcademicsPage = lazy(() => import('@/pages/admin/AcademicsPage').then((m) => ({ default: m.AcademicsPage })));
const AttendanceAdminPage = lazy(() => import('@/pages/admin/AttendanceAdminPage').then((m) => ({ default: m.AttendanceAdminPage })));
const CommunicationPage = lazy(() => import('@/pages/admin/CommunicationPage').then((m) => ({ default: m.CommunicationPage })));
const ReportsPage = lazy(() => import('@/pages/admin/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const InsightsPage = lazy(() => import('@/pages/admin/InsightsPage').then((m) => ({ default: m.InsightsPage })));

// Teacher pages
const TeacherDashboard = lazy(() => import('@/pages/teacher/TeacherDashboard').then((m) => ({ default: m.TeacherDashboard })));
const TeacherAttendancePage = lazy(() => import('@/pages/teacher/TeacherAttendancePage').then((m) => ({ default: m.TeacherAttendancePage })));
const TeacherAssignmentsPage = lazy(() => import('@/pages/teacher/TeacherAssignmentsPage').then((m) => ({ default: m.TeacherAssignmentsPage })));
const TeacherExamsPage = lazy(() => import('@/pages/teacher/TeacherExamsPage').then((m) => ({ default: m.TeacherExamsPage })));
const TeacherPerformancePage = lazy(() => import('@/pages/teacher/TeacherPerformancePage').then((m) => ({ default: m.TeacherPerformancePage })));

// Student pages
const StudentDashboard = lazy(() => import('@/pages/student/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const StudentClassesPage = lazy(() => import('@/pages/student/StudentClassesPage').then((m) => ({ default: m.StudentClassesPage })));
const StudentTimetablePage = lazy(() => import('@/pages/student/StudentTimetablePage').then((m) => ({ default: m.StudentTimetablePage })));
const StudentAttendancePage = lazy(() => import('@/pages/student/StudentAttendancePage').then((m) => ({ default: m.StudentAttendancePage })));
const StudentAssignmentsPage = lazy(() => import('@/pages/student/StudentAssignmentsPage').then((m) => ({ default: m.StudentAssignmentsPage })));
const StudentExamsPage = lazy(() => import('@/pages/student/StudentExamsPage').then((m) => ({ default: m.StudentExamsPage })));
const StudentFeesPage = lazy(() => import('@/pages/student/StudentFeesPage').then((m) => ({ default: m.StudentFeesPage })));

// Parent pages
const ParentDashboard = lazy(() => import('@/pages/parent/ParentDashboard').then((m) => ({ default: m.ParentDashboard })));
const ParentAttendancePage = lazy(() => import('@/pages/parent/ParentAttendancePage').then((m) => ({ default: m.ParentAttendancePage })));
const ParentAcademicsPage = lazy(() => import('@/pages/parent/ParentAcademicsPage').then((m) => ({ default: m.ParentAcademicsPage })));
const ParentFeesPage = lazy(() => import('@/pages/parent/ParentFeesPage').then((m) => ({ default: m.ParentFeesPage })));

// Shared pages
const LiveClassesPage = lazy(() => import('@/pages/shared/LiveClassesPage').then((m) => ({ default: m.LiveClassesPage })));
const RecordedClassesPage = lazy(() => import('@/pages/shared/RecordedClassesPage').then((m) => ({ default: m.RecordedClassesPage })));
const SyllabusPage = lazy(() => import('@/pages/shared/SyllabusPage').then((m) => ({ default: m.SyllabusPage })));
const StudyMaterialPage = lazy(() => import('@/pages/shared/StudyMaterialPage').then((m) => ({ default: m.StudyMaterialPage })));
const MessagesPage = lazy(() => import('@/pages/shared/MessagesPage').then((m) => ({ default: m.MessagesPage })));
const AnnouncementsPage = lazy(() => import('@/pages/shared/AnnouncementsPage').then((m) => ({ default: m.AnnouncementsPage })));
const CalendarPage = lazy(() => import('@/pages/shared/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const ProfileSettingsPage = lazy(() => import('@/pages/shared/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage })));

const RouteFallback: React.FC = () => (
  <div className="min-h-[50vh] w-full flex items-center justify-center p-8">
    <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
      <span className="h-2.5 w-2.5 bg-copper animate-pulse" />
      <span>Loading view...</span>
    </div>
  </div>
);

const RootRedirect: React.FC = () => {
  const { state } = useApp();
  if (!state.session) return <Navigate to="/login" replace />;
  return <Navigate to={`/${state.session.role}`} replace />;
};

export const App: React.FC = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/sellbird" element={<SellbirdDashboard />} />

        {/* Dedicated Fullscreen Mobile App View */}
        <Route
          path="/tms/mobile"
          element={
            <div className="h-[100dvh] w-full max-w-full overflow-hidden">
              <TmsMobileApp />
            </div>
          }
        />

        {/* TMS — TUITION MANAGEMENT SYSTEM (100 Students, Classes 11–12) */}
        <Route path="/tms" element={<TmsShell />}>
          <Route index element={<TmsDashboardPage />} />
          <Route path="timetable" element={<TmsTimetablePage />} />
          <Route path="attendance" element={<TmsAttendancePage />} />
          <Route path="fees" element={<TmsFeesPage />} />
          <Route path="students" element={<TmsStudentsPage />} />
          <Route path="academics" element={<TmsAcademicsPage />} />
          <Route path="notices" element={<TmsNoticesLeavePage />} />
        </Route>

        {/* ADMIN PORTAL (UMS / SMS) */}
        <Route element={<ProtectedRoute allowed={['admin']} />}>
          <Route path="/admin" element={<AppShell />}>
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="batches" element={<BatchesPage />} />
            <Route path="timetable" element={<TimetablePage />} />
            <Route path="attendance" element={<AttendanceAdminPage />} />
            <Route path="fees" element={<FeesPage />} />
            <Route path="academics" element={<AcademicsPage />} />
            <Route path="syllabus" element={<SyllabusPage />} />
            <Route path="live-classes" element={<LiveClassesPage />} />
            <Route path="recordings" element={<RecordedClassesPage />} />
            <Route path="communication" element={<CommunicationPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="settings" element={<ProfileSettingsPage />} />
          </Route>
        </Route>

        {/* TEACHER PORTAL */}
        <Route element={<ProtectedRoute allowed={['teacher']} />}>
          <Route path="/teacher" element={<AppShell />}>
            <Route index element={<TeacherDashboard />} />
            <Route path="attendance" element={<TeacherAttendancePage />} />
            <Route path="assignments" element={<TeacherAssignmentsPage />} />
            <Route path="exams" element={<TeacherExamsPage />} />
            <Route path="performance" element={<TeacherPerformancePage />} />
            <Route path="syllabus" element={<SyllabusPage />} />
            <Route path="live-classes" element={<LiveClassesPage />} />
            <Route path="recordings" element={<RecordedClassesPage />} />
            <Route path="materials" element={<StudyMaterialPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="settings" element={<ProfileSettingsPage />} />
          </Route>
        </Route>

        {/* STUDENT PORTAL */}
        <Route element={<ProtectedRoute allowed={['student']} />}>
          <Route path="/student" element={<AppShell />}>
            <Route index element={<StudentDashboard />} />
            <Route path="classes" element={<StudentClassesPage />} />
            <Route path="timetable" element={<StudentTimetablePage />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="assignments" element={<StudentAssignmentsPage />} />
            <Route path="materials" element={<StudyMaterialPage />} />
            <Route path="live-classes" element={<LiveClassesPage />} />
            <Route path="recordings" element={<RecordedClassesPage />} />
            <Route path="exams" element={<StudentExamsPage />} />
            <Route path="fees" element={<StudentFeesPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="settings" element={<ProfileSettingsPage />} />
          </Route>
        </Route>

        {/* PARENT PORTAL */}
        <Route element={<ProtectedRoute allowed={['parent']} />}>
          <Route path="/parent" element={<AppShell />}>
            <Route index element={<ParentDashboard />} />
            <Route path="attendance" element={<ParentAttendancePage />} />
            <Route path="academics" element={<ParentAcademicsPage />} />
            <Route path="fees" element={<ParentFeesPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="settings" element={<ProfileSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </Suspense>
  );
};

export default App;
