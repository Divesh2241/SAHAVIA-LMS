import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/auth/LoginPage';
import { useApp } from '@/store/AppContext';

// TMS (Tuition Management System — 100 students, Classes 11–12)
import { TmsShell } from '@/components/tms/TmsShell';
import { TmsMobileApp } from '@/components/tms/TmsMobileApp';
import { TmsDashboardPage } from '@/pages/tms/TmsDashboardPage';
import { TmsAttendancePage } from '@/pages/tms/TmsAttendancePage';
import { TmsFeesPage } from '@/pages/tms/TmsFeesPage';
import { TmsStudentsPage } from '@/pages/tms/TmsStudentsPage';
import { TmsAcademicsPage } from '@/pages/tms/TmsAcademicsPage';
import { TmsNoticesLeavePage } from '@/pages/tms/TmsNoticesLeavePage';
import { TmsTimetablePage } from '@/pages/tms/TmsTimetablePage';

// Admin pages
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { StudentsPage } from '@/pages/admin/StudentsPage';
import { TeachersPage } from '@/pages/admin/TeachersPage';
import { BatchesPage } from '@/pages/admin/BatchesPage';
import { TimetablePage } from '@/pages/admin/TimetablePage';
import { FeesPage } from '@/pages/admin/FeesPage';
import { AcademicsPage } from '@/pages/admin/AcademicsPage';
import { AttendanceAdminPage } from '@/pages/admin/AttendanceAdminPage';
import { CommunicationPage } from '@/pages/admin/CommunicationPage';
import { ReportsPage } from '@/pages/admin/ReportsPage';
import { InsightsPage } from '@/pages/admin/InsightsPage';

// Teacher pages
import { TeacherDashboard } from '@/pages/teacher/TeacherDashboard';
import { TeacherAttendancePage } from '@/pages/teacher/TeacherAttendancePage';
import { TeacherAssignmentsPage } from '@/pages/teacher/TeacherAssignmentsPage';
import { TeacherExamsPage } from '@/pages/teacher/TeacherExamsPage';
import { TeacherPerformancePage } from '@/pages/teacher/TeacherPerformancePage';

// Student pages
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { StudentClassesPage } from '@/pages/student/StudentClassesPage';
import { StudentTimetablePage } from '@/pages/student/StudentTimetablePage';
import { StudentAttendancePage } from '@/pages/student/StudentAttendancePage';
import { StudentAssignmentsPage } from '@/pages/student/StudentAssignmentsPage';
import { StudentExamsPage } from '@/pages/student/StudentExamsPage';
import { StudentFeesPage } from '@/pages/student/StudentFeesPage';

// Parent pages
import { ParentDashboard } from '@/pages/parent/ParentDashboard';
import { ParentAttendancePage } from '@/pages/parent/ParentAttendancePage';
import { ParentAcademicsPage } from '@/pages/parent/ParentAcademicsPage';
import { ParentFeesPage } from '@/pages/parent/ParentFeesPage';

// Shared pages
import { LiveClassesPage } from '@/pages/shared/LiveClassesPage';
import { RecordedClassesPage } from '@/pages/shared/RecordedClassesPage';
import { SyllabusPage } from '@/pages/shared/SyllabusPage';
import { StudyMaterialPage } from '@/pages/shared/StudyMaterialPage';
import { MessagesPage } from '@/pages/shared/MessagesPage';
import { AnnouncementsPage } from '@/pages/shared/AnnouncementsPage';
import { CalendarPage } from '@/pages/shared/CalendarPage';
import { ProfileSettingsPage } from '@/pages/shared/ProfileSettingsPage';

const RootRedirect: React.FC = () => {
  const { state } = useApp();
  if (!state.session) return <Navigate to="/login" replace />;
  return <Navigate to={`/${state.session.role}`} replace />;
};

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Dedicated Fullscreen Mobile App View (ideal for direct phone links!) */}
      <Route
        path="/tms/mobile"
        element={
          <div className="h-screen w-screen overflow-hidden">
            <TmsMobileApp />
          </div>
        }
      />

      {/* TMS — TUITION MANAGEMENT SYSTEM (B.S. Academy Recommended: 100 Students, Classes 11–12) */}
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
  );
};

export default App;
