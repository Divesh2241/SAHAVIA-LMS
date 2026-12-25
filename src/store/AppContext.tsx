import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Announcement,
  Assignment,
  AttendanceMethod,
  AttendanceRuleConfig,
  AttendanceStatus,
  AuditLog,
  AuthSession,
  Batch,
  CampusState,
  Exam,
  FeeInvoice,
  FeePayment,
  LiveClass,
  NotificationChannel,
  NotificationItem,
  RecordedClass,
  Student,
  StudyMaterial,
  SyllabusChapter,
  Teacher,
  TimetableSlot,
  UserRole,
} from '@/types/domain';
import { createSeedState, DEMO_ACCOUNTS } from '@/data/seed';
import { formatDateShort, formatINR, formatTime12, getInvoiceBalance, getInvoiceNet, TODAY_ISO, uid } from '@/lib/utils';
import { POLITE_TEMPLATES } from '@/lib/notifications';
import { toast } from 'sonner';

const STORAGE_KEY = 'bs_academy_campus_os_v1';

interface AppContextValue {
  state: CampusState;
  loginAsRole: (role: UserRole, customUserId?: string) => void;
  loginByEmail: (email: string, password: string) => { ok: boolean; role?: UserRole; error?: string };
  registerDemoAccount: (payload: {
    role: Exclude<UserRole, 'admin'>;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    batchId?: string;
    linkStudentEmail?: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  switchParentChild: (studentId: string) => void;
  toggleDarkMode: () => void;
  resetDemoData: () => void;

  // Students CRUD
  addStudent: (payload: {
    fullName: string;
    email: string;
    phone: string;
    gender: 'M' | 'F';
    dob: string;
    batchId: string;
    parentName: string;
    parentPhone: string;
    address: string;
    scholarshipPercent: number;
  }) => void;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  toggleStudentActive: (id: string) => void;

  // Teachers CRUD
  addTeacher: (payload: Omit<Teacher, 'id' | 'employeeCode' | 'isActive' | 'joinedOn' | 'performanceRating'>) => void;
  updateTeacher: (id: string, patch: Partial<Teacher>) => void;

  // Batches CRUD
  addBatch: (payload: Omit<Batch, 'id'>) => void;
  updateBatch: (id: string, patch: Partial<Batch>) => void;

  // Timetable
  updateTimetableSlot: (slotId: string, patch: Partial<TimetableSlot>, notifyReason?: string) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => { ok: boolean; conflict?: string };

  // Attendance Engine
  markSessionAttendance: (params: {
    sessionId: string;
    batchId: string;
    subjectId: string;
    teacherId: string;
    date: string;
    statuses: Record<string, { status: AttendanceStatus; method?: AttendanceMethod; remark?: string }>;
    lockAfter?: boolean;
  }) => void;
  rotateSessionQr: (sessionId: string) => string;
  submitStudentQrScan: (sessionId: string, studentId: string, token: string) => { ok: boolean; message: string };
  reviewPendingQrScan: (scanId: string, approve: boolean) => void;
  submitCorrectionRequest: (params: {
    recordId: string;
    studentId: string;
    batchId: string;
    subjectId: string;
    date: string;
    previousStatus: AttendanceStatus;
    requestedStatus: AttendanceStatus;
    reason: string;
  }) => void;
  reviewCorrectionRequest: (corrId: string, approve: boolean) => void;
  updateAttendanceRules: (patch: Partial<AttendanceRuleConfig>) => void;

  // Assignments
  createAssignment: (payload: Omit<Assignment, 'id' | 'createdAt'>) => void;
  submitAssignment: (assignmentId: string, studentId: string, payload: { answerText: string; fileName?: string }) => void;
  evaluateSubmission: (submissionId: string, payload: { marksObtained: number; feedback: string; status?: 'evaluated' | 'returned' }) => void;

  // Exams & Marks
  createExam: (payload: Omit<Exam, 'id'>) => string;
  saveExamMarks: (examId: string, entries: Record<string, { marks: number; remark?: string }>) => void;
  publishExamResults: (examId: string) => void;

  // Fees & Payments
  createFeeInvoice: (payload: Omit<FeeInvoice, 'id' | 'invoiceNo' | 'remindersSent'>) => void;
  sendFeeReminder: (invoiceId: string, channel?: NotificationChannel) => void;
  simulateFeePayment: (invoiceId: string, amount: number, mode: FeePayment['mode']) => FeePayment | null;

  // Live & Recorded Classes
  addLiveClass: (payload: Omit<LiveClass, 'id'>) => void;
  updateLiveClassStatus: (id: string, status: LiveClass['status']) => void;
  addRecordedClass: (payload: Omit<RecordedClass, 'id' | 'isSample'>) => void;
  updateRecoveryWatch: (studentId: string, recordingId: string, watchPercent: number) => void;
  completeRecoveryQuiz: (studentId: string, recordingId: string, scorePercent: number) => void;

  // Syllabus & Materials
  updateSyllabusStatus: (chapterId: string, status: SyllabusChapter['status']) => void;
  toggleSyllabusTopic: (chapterId: string, topicId: string) => void;
  addStudyMaterial: (payload: Omit<StudyMaterial, 'id' | 'uploadedAt' | 'downloads'>) => void;
  incrementMaterialDownload: (id: string) => void;

  // Communication, Leave, Messages
  createAnnouncement: (payload: Omit<Announcement, 'id' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  retryNotification: (id: string) => void;
  toggleTemplateEnabled: (id: string) => void;
  submitLeaveRequest: (payload: { studentId: string; parentId: string; fromDate: string; toDate: string; reason: string }) => void;
  reviewLeaveRequest: (id: string, approve: boolean) => void;
  sendMessage: (payload: { parentId: string; studentId: string; teacherId: string; senderRole: 'parent' | 'teacher'; senderName: string; body: string }) => void;
  updateParentChannel: (parentId: string, channel: NotificationChannel, dndEnabled: boolean) => void;

  // Demo Control Centre Instant Triggers
  triggerDemoAbsence: (studentId?: string) => void;
  triggerDemoFeeReminder: (studentId?: string) => void;
  triggerDemoAssignment: () => void;
  triggerDemoPublishMarks: () => void;
  triggerDemoPayment: () => void;
  triggerDemoRecording: () => void;

  // Helpers
  getStudentAttendanceStats: (studentId: string) => {
    total: number;
    present: number;
    late: number;
    absent: number;
    leave: number;
    percent: number;
    consecutiveAbsences: number;
  };
  getBatchStudents: (batchId: string) => Student[];
  getVisibleNotifications: () => NotificationItem[];
  getUnreadCount: () => number;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): CampusState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CampusState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.students) && parsed.students.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to fresh seed state
  }
  return createSeedState();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CampusState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback — keep working in memory
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state.darkMode]);

  const appendLog = (prev: CampusState, action: string, entityType: string, details: string, entityId?: string): AuditLog[] => {
    const actor = prev.session;
    const entry: AuditLog = {
      id: uid('log'),
      actorName: actor?.name || 'System Demo',
      actorRole: actor?.role || 'admin',
      action,
      entityType,
      entityId,
      details,
      createdAt: new Date().toISOString(),
    };
    return [entry, ...prev.auditLogs].slice(0, 120);
  };

  const makeSessionForRole = (s: CampusState, role: UserRole, customUserId?: string): AuthSession => {
    if (role === 'admin') {
      return {
        role: 'admin',
        userId: DEMO_ACCOUNTS.admin.id,
        name: DEMO_ACCOUNTS.admin.name,
        email: DEMO_ACCOUNTS.admin.email,
        subtitle: DEMO_ACCOUNTS.admin.subtitle,
      };
    }
    if (role === 'teacher') {
      const t = s.teachers.find((x) => x.id === (customUserId || DEMO_ACCOUNTS.teacher.id)) || s.teachers[0];
      return {
        role: 'teacher',
        userId: t.id,
        name: t.fullName,
        email: t.email,
        subtitle: `${t.department} Dept · ${t.qualification}`,
      };
    }
    if (role === 'student') {
      const stu = s.students.find((x) => x.id === (customUserId || DEMO_ACCOUNTS.student.id)) || s.students[0];
      const b = s.batches.find((x) => x.id === stu.batchId);
      return {
        role: 'student',
        userId: stu.id,
        name: stu.fullName,
        email: stu.email,
        subtitle: `${b?.name || `Class ${stu.classLevel}`} · Roll No ${stu.rollNo}`,
      };
    }
    const par = s.parents.find((x) => x.id === (customUserId || DEMO_ACCOUNTS.parent.id)) || s.parents[0];
    return {
      role: 'parent',
      userId: par.id,
      name: par.fullName,
      email: par.email,
      subtitle: `Parent Portal · ${par.childIds.length} Linked Child${par.childIds.length > 1 ? 'ren' : ''}`,
      activeChildId: par.childIds[0],
    };
  };

  const loginAsRole = useCallback((role: UserRole, customUserId?: string) => {
    setState((prev) => ({
      ...prev,
      session: makeSessionForRole(prev, role, customUserId),
    }));
  }, []);

  const loginByEmail: AppContextValue['loginByEmail'] = useCallback((rawEmail, rawPassword) => {
    const email = rawEmail.trim().toLowerCase();
    const pwd = rawPassword.trim();
    if (!email || !pwd) return { ok: false, error: 'Please enter both email and password.' };

    // Resolve password registry stored alongside sandbox (default Demo@123 for seeded records)
    let pwdMap: Record<string, string> = {};
    try {
      pwdMap = JSON.parse(localStorage.getItem('bs_academy_demo_pwds') || '{}');
    } catch {
      pwdMap = {};
    }
    const checkPwd = (expectedEmail: string) => (pwdMap[expectedEmail] || 'Demo@123') === pwd;

    if (email === DEMO_ACCOUNTS.admin.email.toLowerCase()) {
      if (!checkPwd(email)) return { ok: false, error: 'Incorrect password. Demo password is Demo@123.' };
      setState((prev) => ({ ...prev, session: makeSessionForRole(prev, 'admin') }));
      toast.success('Signed in as Admin (Director).');
      return { ok: true, role: 'admin' };
    }
    const t = state.teachers.find((x) => x.email.toLowerCase() === email);
    if (t) {
      if (!checkPwd(email)) return { ok: false, error: 'Incorrect password. Demo password is Demo@123.' };
      setState((prev) => ({ ...prev, session: makeSessionForRole(prev, 'teacher', t.id) }));
      toast.success(`Signed in as Teacher: ${t.fullName}.`);
      return { ok: true, role: 'teacher' };
    }
    const stu = state.students.find((x) => x.email.toLowerCase() === email);
    if (stu) {
      if (!checkPwd(email)) return { ok: false, error: 'Incorrect password. Demo password is Demo@123.' };
      setState((prev) => ({ ...prev, session: makeSessionForRole(prev, 'student', stu.id) }));
      toast.success(`Signed in as Student: ${stu.fullName}.`);
      return { ok: true, role: 'student' };
    }
    const par = state.parents.find((x) => x.email.toLowerCase() === email);
    if (par) {
      if (!checkPwd(email)) return { ok: false, error: 'Incorrect password. Demo password is Demo@123.' };
      setState((prev) => ({ ...prev, session: makeSessionForRole(prev, 'parent', par.id) }));
      toast.success(`Signed in as Parent: ${par.fullName}.`);
      return { ok: true, role: 'parent' };
    }
    return {
      ok: false,
      error: 'No account found with that email. Use one of the demo emails below or switch to Register.',
    };
  }, [state.teachers, state.students, state.parents]);

  const registerDemoAccount: AppContextValue['registerDemoAccount'] = useCallback((payload) => {
    const email = payload.email.trim().toLowerCase();
    const fullName = payload.fullName.trim();
    if (fullName.length < 2) return { ok: false, error: 'Enter your full name.' };
    if (!email.includes('@')) return { ok: false, error: 'Enter a valid email address.' };
    if (payload.password.trim().length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };

    const exists =
      email === DEMO_ACCOUNTS.admin.email.toLowerCase() ||
      state.teachers.some((t) => t.email.toLowerCase() === email) ||
      state.students.some((s) => s.email.toLowerCase() === email) ||
      state.parents.some((p) => p.email.toLowerCase() === email);
    if (exists) return { ok: false, error: 'An account with this email already exists. Use Sign In.' };

    try {
      const pwdMap = JSON.parse(localStorage.getItem('bs_academy_demo_pwds') || '{}');
      pwdMap[email] = payload.password.trim();
      localStorage.setItem('bs_academy_demo_pwds', JSON.stringify(pwdMap));
    } catch {
      // Ignore storage errors
    }

    if (payload.role === 'teacher') {
      const newId = uid('t');
      const teacher: Teacher = {
        id: newId,
        employeeCode: `BSA-F${String(state.teachers.length + 1).padStart(2, '0')}`,
        fullName,
        email,
        phone: payload.phone.trim() || '+91 98120 00000',
        department: 'Commerce',
        qualification: 'Faculty (Registered Demo)',
        experienceYears: 4,
        subjectIds: ['sub-12-acc'],
        batchIds: ['batch-12-com'],
        monthlyWorkloadHours: 60,
        performanceRating: 4.6,
        isActive: true,
        joinedOn: TODAY_ISO,
      };
      setState((prev) => ({
        ...prev,
        teachers: [...prev.teachers, teacher],
        session: {
          role: 'teacher',
          userId: newId,
          name: teacher.fullName,
          email: teacher.email,
          subtitle: `${teacher.department} Dept · ${teacher.qualification}`,
        },
        auditLogs: appendLog(prev, 'DEMO_ACCOUNT_REGISTERED', 'teacher', `Self-registered demo teacher ${teacher.fullName} (${teacher.email}).`, newId),
      }));
      toast.success(`Teacher account registered & signed in as ${fullName}.`);
      return { ok: true };
    }

    if (payload.role === 'parent') {
      const newId = uid('par');
      const linked = payload.linkStudentEmail
        ? state.students.find((s) => s.email.toLowerCase() === payload.linkStudentEmail!.trim().toLowerCase())
        : state.students.find((s) => s.id === 'stu-12com-18');
      const ward = linked || state.students[0];
      const parent = {
        id: newId,
        fullName,
        email,
        phone: payload.phone.trim() || '+91 98130 00000',
        occupation: 'Guardian (Registered Demo)',
        address: 'Sector 7, Karnal',
        preferredChannel: 'whatsapp' as NotificationChannel,
        childIds: [ward.id],
        dndEnabled: false,
      };
      setState((prev) => ({
        ...prev,
        parents: [...prev.parents, parent],
        session: {
          role: 'parent',
          userId: newId,
          name: parent.fullName,
          email: parent.email,
          subtitle: `Parent Portal · Linked to ${ward.fullName}`,
          activeChildId: ward.id,
        },
        auditLogs: appendLog(prev, 'DEMO_ACCOUNT_REGISTERED', 'parent', `Self-registered demo parent ${parent.fullName}, linked to ${ward.fullName}.`, newId),
      }));
      toast.success(`Parent account registered & linked to ${ward.fullName}.`);
      return { ok: true };
    }

    // Student self-registration
    const batch = state.batches.find((b) => b.id === (payload.batchId || 'batch-12-com')) || state.batches[0];
    const newStuId = uid('stu');
    const newParId = uid('par');
    const rollNo = state.students.filter((s) => s.batchId === batch.id).length + 1;
    const admNo = `BSA-2026-${1300 + state.students.length}`;
    const stu: Student = {
      id: newStuId,
      admissionNo: admNo,
      rollNo,
      fullName,
      email,
      phone: payload.phone.trim() || '+91 98960 00000',
      gender: 'M',
      dob: '2009-04-12',
      classLevel: batch.classLevel,
      batchId: batch.id,
      parentId: newParId,
      subjectIds: [...batch.subjectIds],
      bloodGroup: 'B+',
      address: 'Sector 7, Karnal',
      joinedOn: TODAY_ISO,
      isActive: true,
      scholarshipPercent: 0,
      documents: [{ id: uid('doc'), title: 'Digital Registration Form', docType: 'ID Proof', uploadedAt: TODAY_ISO, verified: true }],
    };
    const guardian = {
      id: newParId,
      fullName: `Guardian of ${fullName.split(' ')[0]}`,
      email: `parent.${newStuId}@parent.local`,
      phone: payload.phone.trim() || '+91 98130 00000',
      occupation: 'Guardian',
      address: 'Sector 7, Karnal',
      preferredChannel: 'whatsapp' as NotificationChannel,
      childIds: [newStuId],
      dndEnabled: false,
    };
    setState((prev) => {
      const fs = prev.feeStructures.find((f) => f.classLevel === batch.classLevel && f.stream === batch.stream);
      const baseFee = fs?.monthlyFee || 3800;
      return {
        ...prev,
        students: [stu, ...prev.students],
        parents: [...prev.parents, guardian],
        feeInvoices: [
          {
            id: uid('inv'),
            invoiceNo: `BSA-INV-${5200 + prev.feeInvoices.length}`,
            studentId: newStuId,
            batchId: batch.id,
            title: 'December 2026 Tuition Fee',
            planType: 'monthly',
            amount: baseFee,
            discount: 0,
            scholarship: 0,
            lateFee: 0,
            paidAmount: 0,
            dueDate: '2026-12-31',
            status: 'pending',
            remindersSent: 0,
          },
          ...prev.feeInvoices,
        ],
        session: {
          role: 'student',
          userId: newStuId,
          name: stu.fullName,
          email: stu.email,
          subtitle: `${batch.name} · Roll No ${rollNo}`,
        },
        auditLogs: appendLog(prev, 'DEMO_ACCOUNT_REGISTERED', 'student', `Self-registered demo student ${stu.fullName} (${admNo}) into ${batch.name}.`, newStuId),
      };
    });
    toast.success(`Student account created (${admNo}) & signed in!`);
    return { ok: true };
  }, [state.teachers, state.students, state.parents, state.batches]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, session: null }));
  }, []);

  const switchParentChild = useCallback((studentId: string) => {
    setState((prev) => {
      if (!prev.session || prev.session.role !== 'parent') return prev;
      return { ...prev, session: { ...prev.session, activeChildId: studentId } };
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState((prev) => {
      const fresh = createSeedState();
      return { ...fresh, session: prev.session ? makeSessionForRole(fresh, prev.session.role) : null, darkMode: prev.darkMode };
    });
    toast.success('Sandbox reset to baseline records (120 students, 12 faculty, 6 batches).');
  }, []);

  // ---------- STUDENTS CRUD ----------
  const addStudent: AppContextValue['addStudent'] = useCallback((payload) => {
    setState((prev) => {
      const batch = prev.batches.find((b) => b.id === payload.batchId);
      if (!batch) return prev;
      const batchCount = prev.students.filter((s) => s.batchId === batch.id).length;
      const newStuId = uid('stu');
      const newParId = uid('par');
      const admNo = `BSA-2026-${1200 + prev.students.length}`;
      const stu: Student = {
        id: newStuId,
        admissionNo: admNo,
        rollNo: batchCount + 1,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        gender: payload.gender,
        dob: payload.dob,
        classLevel: batch.classLevel,
        batchId: batch.id,
        parentId: newParId,
        subjectIds: [...batch.subjectIds],
        bloodGroup: 'B+',
        address: payload.address.trim() || 'Sector 7, Karnal',
        joinedOn: TODAY_ISO,
        isActive: true,
        scholarshipPercent: payload.scholarshipPercent || 0,
        documents: [{ id: uid('doc'), title: 'Admission Form (Digital)', docType: 'ID Proof', uploadedAt: TODAY_ISO, verified: true }],
      };
      const parent = {
        id: newParId,
        fullName: payload.parentName.trim(),
        email: `${payload.parentName.toLowerCase().replace(/\s+/g, '.')}.${prev.parents.length}@parent.local`,
        phone: payload.parentPhone.trim(),
        occupation: 'Guardian',
        address: stu.address,
        preferredChannel: 'whatsapp' as NotificationChannel,
        childIds: [newStuId],
        dndEnabled: false,
      };
      const fs = prev.feeStructures.find((f) => f.classLevel === batch.classLevel && f.stream === batch.stream);
      const newInv: FeeInvoice = {
        id: uid('inv'),
        invoiceNo: `BSA-INV-${5000 + prev.feeInvoices.length}`,
        studentId: newStuId,
        batchId: batch.id,
        title: 'Admission & December 2026 Tuition',
        planType: 'monthly',
        amount: fs?.monthlyFee || 3500,
        discount: 0,
        scholarship: Math.round(((fs?.monthlyFee || 3500) * stu.scholarshipPercent) / 100),
        lateFee: 0,
        paidAmount: 0,
        dueDate: '2026-12-31',
        status: 'pending',
        remindersSent: 0,
      };
      return {
        ...prev,
        students: [stu, ...prev.students],
        parents: [...prev.parents, parent],
        feeInvoices: [newInv, ...prev.feeInvoices],
        auditLogs: appendLog(prev, 'STUDENT_ENROLLED', 'student', `Enrolled ${stu.fullName} (${admNo}) into ${batch.name}.`, stu.id),
      };
    });
    toast.success(`Student "${payload.fullName}" enrolled with fee invoice generated.`);
  }, []);

  const updateStudent = useCallback((id: string, patch: Partial<Student>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      auditLogs: appendLog(prev, 'STUDENT_UPDATED', 'student', `Updated student record ${id}.`, id),
    }));
    toast.success('Student profile updated.');
  }, []);

  const toggleStudentActive = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.students.find((s) => s.id === id);
      if (!target) return prev;
      return {
        ...prev,
        students: prev.students.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
        auditLogs: appendLog(prev, target.isActive ? 'STUDENT_DEACTIVATED' : 'STUDENT_REACTIVATED', 'student', `${target.fullName} set ${target.isActive ? 'inactive' : 'active'}.`, id),
      };
    });
  }, []);

  // ---------- TEACHERS & BATCHES ----------
  const addTeacher: AppContextValue['addTeacher'] = useCallback((payload) => {
    setState((prev) => {
      const t: Teacher = {
        ...payload,
        id: uid('t'),
        employeeCode: `BSA-F${String(prev.teachers.length + 1).padStart(2, '0')}`,
        isActive: true,
        joinedOn: TODAY_ISO,
        performanceRating: 4.5,
      };
      return {
        ...prev,
        teachers: [...prev.teachers, t],
        auditLogs: appendLog(prev, 'TEACHER_ADDED', 'teacher', `Added faculty ${t.fullName} (${t.department}).`, t.id),
      };
    });
    toast.success(`Teacher "${payload.fullName}" added to faculty directory.`);
  }, []);

  const updateTeacher = useCallback((id: string, patch: Partial<Teacher>) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      auditLogs: appendLog(prev, 'TEACHER_UPDATED', 'teacher', `Updated teacher profile ${id}.`, id),
    }));
    toast.success('Faculty record saved.');
  }, []);

  const addBatch: AppContextValue['addBatch'] = useCallback((payload) => {
    setState((prev) => {
      const b: Batch = { ...payload, id: uid('batch') };
      return {
        ...prev,
        batches: [...prev.batches, b],
        auditLogs: appendLog(prev, 'BATCH_CREATED', 'batch', `Created batch ${b.name} (${b.room}).`, b.id),
      };
    });
    toast.success(`Batch "${payload.name}" created.`);
  }, []);

  const updateBatch = useCallback((id: string, patch: Partial<Batch>) => {
    setState((prev) => ({
      ...prev,
      batches: prev.batches.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      auditLogs: appendLog(prev, 'BATCH_UPDATED', 'batch', `Updated batch ${id}.`, id),
    }));
    toast.success('Batch configuration updated.');
  }, []);

  // ---------- TIMETABLE ----------
  const hasConflict = (slots: TimetableSlot[], candidate: Omit<TimetableSlot, 'id'>, excludeId?: string): string | null => {
    const overlap = (a1: string, a2: string, b1: string, b2: string) => a1 < b2 && b1 < a2;
    for (const s of slots) {
      if (s.id === excludeId || s.dayOfWeek !== candidate.dayOfWeek) continue;
      if (!overlap(s.startTime, s.endTime, candidate.startTime, candidate.endTime)) continue;
      if (s.teacherId === candidate.teacherId) return `Teacher already scheduled (${s.startTime}–${s.endTime} in ${s.room}).`;
      if (s.room === candidate.room) return `Classroom ${s.room} occupied (${s.startTime}–${s.endTime}).`;
      if (s.batchId === candidate.batchId) return `Batch already has a class (${s.startTime}–${s.endTime}).`;
    }
    return null;
  };

  const addTimetableSlot: AppContextValue['addTimetableSlot'] = useCallback((slot) => {
    const conflict = hasConflict(state.timetable, slot);
    if (conflict) return { ok: false, conflict };
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...slot, id: uid('tt') }],
      auditLogs: appendLog(prev, 'TIMETABLE_SLOT_ADDED', 'timetable', `Added slot ${slot.startTime}–${slot.endTime} in ${slot.room}.`),
    }));
    toast.success('Timetable slot scheduled with zero conflicts.');
    return { ok: true };
  }, [state.timetable]);

  const updateTimetableSlot: AppContextValue['updateTimetableSlot'] = useCallback((slotId, patch, notifyReason) => {
    setState((prev) => {
      const existing = prev.timetable.find((x) => x.id === slotId);
      if (!existing) return prev;
      const updated = { ...existing, ...patch, rescheduledNote: notifyReason || patch.rescheduledNote || existing.rescheduledNote };
      const batch = prev.batches.find((b) => b.id === updated.batchId);
      const subject = prev.subjects.find((s) => s.id === updated.subjectId);
      const batchStudents = prev.students.filter((s) => s.batchId === updated.batchId);
      const msg = POLITE_TEMPLATES.timetableChange({
        batchName: batch?.name || 'Batch',
        subjectName: subject?.name || 'Subject',
        newTime: `${formatTime12(updated.startTime)} – ${formatTime12(updated.endTime)}`,
        newRoom: updated.room,
        note: notifyReason,
      });

      const newNotifs: NotificationItem[] = [
        {
          id: uid('not'), recipientRole: 'teacher', recipientId: updated.teacherId,
          title: `Schedule Updated — ${batch?.code || ''}`, message: msg, category: 'timetable',
          channel: 'in_app', deliveryStatus: 'delivered', isRead: false, createdAt: new Date().toISOString(),
        },
        ...batchStudents.slice(0, 20).map((stu) => ({
          id: uid('not'), recipientRole: 'student' as UserRole, recipientId: stu.id,
          title: `Timetable Change: ${subject?.name || 'Class'}`, message: msg, category: 'timetable' as const,
          channel: 'push' as NotificationChannel, deliveryStatus: 'simulated' as const, isRead: false, createdAt: new Date().toISOString(),
        })),
        ...Array.from(new Set(batchStudents.map((s) => s.parentId))).slice(0, 20).map((pid) => ({
          id: uid('not'), recipientRole: 'parent' as UserRole, recipientId: pid,
          title: `Class Rescheduled (${batch?.name || ''})`, message: msg, category: 'timetable' as const,
          channel: 'whatsapp' as NotificationChannel, deliveryStatus: 'simulated' as const, isRead: false, createdAt: new Date().toISOString(),
        })),
      ];

      return {
        ...prev,
        timetable: prev.timetable.map((x) => (x.id === slotId ? updated : x)),
        notifications: [...newNotifs, ...prev.notifications],
        auditLogs: appendLog(prev, 'TIMETABLE_RESCHEDULED', 'timetable', `Rescheduled ${subject?.name} (${batch?.code}) to ${updated.startTime}–${updated.endTime} in ${updated.room}. Notified teacher, students & parents.`, slotId),
      };
    });
    toast.success('Timetable updated & simulated alerts sent to teacher, students, and parents.');
  }, []);

  // ---------- ATTENDANCE ENGINE ----------
  const markSessionAttendance: AppContextValue['markSessionAttendance'] = useCallback(({
    sessionId, batchId, subjectId, teacherId, date, statuses, lockAfter,
  }) => {
    setState((prev) => {
      const batch = prev.batches.find((b) => b.id === batchId);
      const subject = prev.subjects.find((s) => s.id === subjectId);
      const teacher = prev.teachers.find((t) => t.id === teacherId);
      const nowIso = new Date().toISOString();

      let nextRecords = [...prev.attendanceRecords];
      const newNotifs: NotificationItem[] = [];
      let absentCount = 0;

      Object.entries(statuses).forEach(([studentId, entry]) => {
        const stu = prev.students.find((s) => s.id === studentId);
        if (!stu) return;
        const idx = nextRecords.findIndex((r) => r.sessionId === sessionId && r.studentId === studentId);
        const rec = {
          id: idx >= 0 ? nextRecords[idx].id : `att-${sessionId}-${studentId}`,
          sessionId, studentId, batchId, subjectId, teacherId, date,
          status: entry.status,
          method: entry.method || (idx >= 0 ? nextRecords[idx].method : 'manual'),
          remark: entry.remark,
          markedAt: nowIso,
          markedBy: teacher?.fullName || 'Teacher',
          verified: true,
        };
        const prevStatus = idx >= 0 ? nextRecords[idx].status : undefined;
        if (idx >= 0) nextRecords[idx] = rec;
        else nextRecords.push(rec);

        if ((entry.status === 'absent' || entry.status === 'late') && entry.status !== prevStatus) {
          absentCount += entry.status === 'absent' ? 1 : 0;
          const parent = prev.parents.find((p) => p.id === stu.parentId);
          const channel = parent?.preferredChannel || 'whatsapp';
          if (prev.attendanceRules.alertOnFirstAbsence) {
            newNotifs.push({
              id: uid('not'),
              recipientRole: 'parent',
              recipientId: stu.parentId,
              title: entry.status === 'absent'
                ? `Absence Alert — ${stu.fullName}`
                : `Late Arrival Notice — ${stu.fullName}`,
              message: POLITE_TEMPLATES.absenceAlert({
                studentName: stu.fullName,
                subjectName: subject?.name || 'Class',
                batchName: batch?.name || 'Batch',
                date: formatDateShort(date),
                status: entry.status,
              }),
              category: 'attendance',
              channel,
              deliveryStatus: 'simulated',
              isRead: false,
              createdAt: nowIso,
              meta: { studentId: stu.id, status: entry.status, subject: subject?.name || '' },
            });
          }
          if (entry.status === 'absent') {
            newNotifs.push({
              id: uid('not'),
              recipientRole: 'student',
              recipientId: stu.id,
              title: `Missed Class Recovery Ready: ${subject?.name || 'Lecture'}`,
              message: `You were marked absent for ${subject?.name || 'today’s class'} on ${formatDateShort(date)}. Check Catch Up Learning for lecture recordings, notes, and revision quiz.`,
              category: 'recording',
              channel: 'in_app',
              deliveryStatus: 'delivered',
              isRead: false,
              createdAt: nowIso,
            });
          }
        }
      });

      const sessExists = prev.attendanceSessions.some((s) => s.id === sessionId);
      const nextSessions = sessExists
        ? prev.attendanceSessions.map((s) =>
            s.id === sessionId
              ? { ...s, isLocked: Boolean(lockAfter || s.isLocked), lockedAt: lockAfter ? nowIso : s.lockedAt }
              : s
          )
        : [
            ...prev.attendanceSessions,
            {
              id: sessionId, batchId, subjectId, teacherId, date,
              startTime: '08:30', endTime: '09:45', room: batch?.room || 'Room 301',
              isLocked: Boolean(lockAfter), lockedAt: lockAfter ? nowIso : undefined,
            },
          ];

      return {
        ...prev,
        attendanceRecords: nextRecords,
        attendanceSessions: nextSessions,
        notifications: [...newNotifs, ...prev.notifications],
        auditLogs: appendLog(
          prev,
          lockAfter ? 'ATTENDANCE_SUBMITTED_LOCKED' : 'ATTENDANCE_SAVED',
          'attendance_session',
          `${batch?.name || batchId} · ${subject?.name || subjectId}: ${Object.keys(statuses).length} students updated (${absentCount} new absence alerts simulated).`,
          sessionId
        ),
      };
    });
    toast.success(lockAfter ? 'Attendance submitted, locked & parent notifications simulated.' : 'Attendance saved.');
  }, []);

  const rotateSessionQr = useCallback((sessionId: string): string => {
    const token = `BSA-QR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 10 * 60000).toISOString();
    setState((prev) => ({
      ...prev,
      attendanceSessions: prev.attendanceSessions.map((s) =>
        s.id === sessionId ? { ...s, qrToken: token, qrExpiresAt: expiresAt } : s
      ),
      auditLogs: appendLog(prev, 'QR_TOKEN_ROTATED', 'attendance_session', `Rotated dynamic QR token to ${token}.`, sessionId),
    }));
    toast.success(`New dynamic QR token active (10 min expiry): ${token}`);
    return token;
  }, []);

  const submitStudentQrScan: AppContextValue['submitStudentQrScan'] = useCallback((sessionId, studentId, token) => {
    const sess = state.attendanceSessions.find((s) => s.id === sessionId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!sess || !stu) return { ok: false, message: 'Invalid session or student.' };
    if (sess.isLocked) return { ok: false, message: 'Attendance session is locked.' };
    if (sess.qrToken && sess.qrToken !== token.trim()) {
      return { ok: false, message: 'QR token expired or does not match active class code.' };
    }
    const already = state.pendingQrScans.some((p) => p.sessionId === sessionId && p.studentId === studentId);
    if (already) return { ok: true, message: 'Scan already queued — awaiting teacher verification.' };

    setState((prev) => ({
      ...prev,
      pendingQrScans: [
        {
          id: uid('qr'),
          sessionId,
          studentId,
          studentName: stu.fullName,
          rollNo: stu.rollNo,
          scannedAt: new Date().toISOString(),
          token: token.trim() || sess.qrToken || 'MANUAL-QR',
          deviceLabel: 'Campus Mobile App (Demo)',
        },
        ...prev.pendingQrScans,
      ],
      notifications: [
        {
          id: uid('not'), recipientRole: 'teacher', recipientId: sess.teacherId,
          title: `QR Scan Pending: ${stu.fullName}`,
          message: `${stu.fullName} (Roll ${stu.rollNo}) scanned session QR and awaits your verification.`,
          category: 'attendance', channel: 'in_app', deliveryStatus: 'delivered', isRead: false, createdAt: new Date().toISOString(),
        },
        ...prev.notifications,
      ],
    }));
    toast.success('QR check-in sent! Pending teacher verification.');
    return { ok: true, message: 'Request queued. Teacher must verify to confirm Present.' };
  }, [state.attendanceSessions, state.students, state.pendingQrScans]);

  const reviewPendingQrScan = useCallback((scanId: string, approve: boolean) => {
    setState((prev) => {
      const scan = prev.pendingQrScans.find((p) => p.id === scanId);
      if (!scan) return prev;
      const sess = prev.attendanceSessions.find((s) => s.id === scan.sessionId);
      let nextRecords = [...prev.attendanceRecords];
      if (approve && sess) {
        const idx = nextRecords.findIndex((r) => r.sessionId === sess.id && r.studentId === scan.studentId);
        const rec = {
          id: idx >= 0 ? nextRecords[idx].id : `att-${sess.id}-${scan.studentId}`,
          sessionId: sess.id, studentId: scan.studentId, batchId: sess.batchId,
          subjectId: sess.subjectId, teacherId: sess.teacherId, date: sess.date,
          status: 'present' as AttendanceStatus, method: 'qr' as AttendanceMethod,
          markedAt: new Date().toISOString(), markedBy: 'QR Verified', verified: true,
        };
        if (idx >= 0) nextRecords[idx] = rec;
        else nextRecords.push(rec);
      }
      return {
        ...prev,
        pendingQrScans: prev.pendingQrScans.filter((p) => p.id !== scanId),
        attendanceRecords: nextRecords,
        auditLogs: appendLog(
          prev,
          approve ? 'QR_SCAN_APPROVED' : 'QR_SCAN_REJECTED',
          'attendance_record',
          `${approve ? 'Verified' : 'Rejected'} QR scan for ${scan.studentName} (Roll ${scan.rollNo}).`,
          scan.sessionId
        ),
      };
    });
    toast.success(approve ? 'QR scan verified — student marked Present.' : 'QR scan rejected.');
  }, []);

  const submitCorrectionRequest: AppContextValue['submitCorrectionRequest'] = useCallback((params) => {
    setState((prev) => ({
      ...prev,
      attendanceCorrections: [
        {
          id: uid('corr'),
          ...params,
          requestedBy: prev.session?.name || 'Teacher',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        ...prev.attendanceCorrections,
      ],
      notifications: [
        {
          id: uid('not'), recipientRole: 'admin', recipientId: 'admin-1',
          title: 'New Attendance Correction Request',
          message: `${prev.session?.name || 'Teacher'} requested changing ${params.previousStatus} → ${params.requestedStatus} (${params.reason}).`,
          category: 'attendance', channel: 'in_app', deliveryStatus: 'delivered', isRead: false, createdAt: new Date().toISOString(),
        },
        ...prev.notifications,
      ],
      auditLogs: appendLog(prev, 'CORRECTION_REQUESTED', 'attendance_correction', `Requested ${params.previousStatus} → ${params.requestedStatus} for student ${params.studentId}.`),
    }));
    toast.success('Correction request sent to Admin for approval.');
  }, []);

  const reviewCorrectionRequest = useCallback((corrId: string, approve: boolean) => {
    setState((prev) => {
      const req = prev.attendanceCorrections.find((c) => c.id === corrId);
      if (!req) return prev;
      const nextRecords = approve
        ? prev.attendanceRecords.map((r) =>
            r.id === req.recordId || (r.studentId === req.studentId && r.date === req.date && r.subjectId === req.subjectId)
              ? { ...r, status: req.requestedStatus, remark: `Corrected by Admin (${req.reason})` }
              : r
          )
        : prev.attendanceRecords;
      return {
        ...prev,
        attendanceRecords: nextRecords,
        attendanceCorrections: prev.attendanceCorrections.map((c) =>
          c.id === corrId ? { ...c, status: approve ? 'approved' : 'rejected', reviewedBy: prev.session?.name || 'Admin' } : c
        ),
        auditLogs: appendLog(
          prev,
          approve ? 'CORRECTION_APPROVED' : 'CORRECTION_REJECTED',
          'attendance_correction',
          `Admin ${approve ? 'approved' : 'rejected'} correction ${req.previousStatus} → ${req.requestedStatus} for ${req.studentId}.`,
          corrId
        ),
      };
    });
    toast.success(approve ? 'Correction approved and attendance history updated.' : 'Correction request rejected.');
  }, []);

  const updateAttendanceRules = useCallback((patch: Partial<AttendanceRuleConfig>) => {
    setState((prev) => ({
      ...prev,
      attendanceRules: { ...prev.attendanceRules, ...patch },
      auditLogs: appendLog(prev, 'ATTENDANCE_RULES_UPDATED', 'settings', 'Updated automated attendance alert thresholds.'),
    }));
    toast.success('Attendance alert rules saved.');
  }, []);

  // ---------- ASSIGNMENTS ----------
  const createAssignment: AppContextValue['createAssignment'] = useCallback((payload) => {
    setState((prev) => {
      const asg: Assignment = { ...payload, id: uid('asg'), createdAt: new Date().toISOString() };
      const subject = prev.subjects.find((s) => s.id === payload.subjectId);
      const targets =
        payload.targetType === 'batch'
          ? prev.students.filter((s) => s.batchId === payload.batchId)
          : prev.students.filter((s) => payload.targetStudentIds.includes(s.id));

      const newSubs = targets.map((stu) => ({
        id: `sub-${asg.id}-${stu.id}`,
        assignmentId: asg.id,
        studentId: stu.id,
        status: 'pending' as const,
      }));
      const notifs: NotificationItem[] = targets.slice(0, 20).map((stu) => ({
        id: uid('not'),
        recipientRole: 'student',
        recipientId: stu.id,
        title: `New Homework: ${asg.title}`,
        message: POLITE_TEMPLATES.homeworkAssigned({
          title: asg.title,
          subjectName: subject?.name || 'Subject',
          dueDate: formatDateShort(asg.dueDate),
        }),
        category: 'homework',
        channel: 'in_app',
        deliveryStatus: 'delivered',
        isRead: false,
        createdAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        assignments: [asg, ...prev.assignments],
        submissions: [...newSubs, ...prev.submissions],
        notifications: [...notifs, ...prev.notifications],
        auditLogs: appendLog(prev, 'ASSIGNMENT_CREATED', 'assignment', `Created "${asg.title}" for ${targets.length} student(s).`, asg.id),
      };
    });
    toast.success(`Assignment "${payload.title}" published.`);
  }, []);

  const submitAssignment: AppContextValue['submitAssignment'] = useCallback((assignmentId, studentId, payload) => {
    setState((prev) => {
      const asg = prev.assignments.find((a) => a.id === assignmentId);
      const stu = prev.students.find((s) => s.id === studentId);
      if (!asg || !stu) return prev;
      const isLate = TODAY_ISO > asg.dueDate;
      const exists = prev.submissions.some((s) => s.assignmentId === assignmentId && s.studentId === studentId);
      const nextSubs = exists
        ? prev.submissions.map((s) =>
            s.assignmentId === assignmentId && s.studentId === studentId
              ? {
                  ...s,
                  status: (isLate ? 'late' : 'submitted') as 'late' | 'submitted',
                  answerText: payload.answerText,
                  fileName: payload.fileName || s.fileName,
                  submittedAt: new Date().toISOString(),
                }
              : s
          )
        : [
            {
              id: `sub-${assignmentId}-${studentId}`,
              assignmentId,
              studentId,
              status: (isLate ? 'late' : 'submitted') as 'late' | 'submitted',
              answerText: payload.answerText,
              fileName: payload.fileName,
              submittedAt: new Date().toISOString(),
            },
            ...prev.submissions,
          ];
      return {
        ...prev,
        submissions: nextSubs,
        notifications: [
          {
            id: uid('not'), recipientRole: 'teacher', recipientId: asg.teacherId,
            title: `Homework Submitted: ${stu.fullName}`,
            message: `${stu.fullName} submitted "${asg.title}"${payload.fileName ? ` (${payload.fileName})` : ''}. Ready for review.`,
            category: 'homework', channel: 'in_app', deliveryStatus: 'delivered', isRead: false, createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: appendLog(prev, 'ASSIGNMENT_SUBMITTED', 'submission', `${stu.fullName} submitted "${asg.title}".`, assignmentId),
      };
    });
    toast.success('Homework submitted! Your teacher has been notified.');
  }, []);

  const evaluateSubmission: AppContextValue['evaluateSubmission'] = useCallback((submissionId, payload) => {
    setState((prev) => {
      const sub = prev.submissions.find((s) => s.id === submissionId);
      if (!sub) return prev;
      const asg = prev.assignments.find((a) => a.id === sub.assignmentId);
      const stu = prev.students.find((s) => s.id === sub.studentId);
      const finalStatus = payload.status || 'evaluated';
      const newNotifs: NotificationItem[] = stu && asg ? [
        {
          id: uid('not'), recipientRole: 'student', recipientId: stu.id,
          title: `Homework ${finalStatus === 'returned' ? 'Returned for Correction' : 'Graded'}: ${asg.title}`,
          message: `Marks: ${payload.marksObtained}/${asg.maxMarks}. Feedback: ${payload.feedback || 'Reviewed.'}`,
          category: 'homework', channel: 'in_app', deliveryStatus: 'delivered', isRead: false, createdAt: new Date().toISOString(),
        },
        {
          id: uid('not'), recipientRole: 'parent', recipientId: stu.parentId,
          title: `${stu.fullName} — Homework ${finalStatus === 'returned' ? 'Revision Requested' : 'Evaluated'}`,
          message: `"${asg.title}" scored ${payload.marksObtained}/${asg.maxMarks}. Teacher feedback: ${payload.feedback || 'Reviewed.'}`,
          category: 'homework', channel: 'whatsapp', deliveryStatus: 'simulated', isRead: false, createdAt: new Date().toISOString(),
        },
      ] : [];
      return {
        ...prev,
        submissions: prev.submissions.map((s) =>
          s.id === submissionId
            ? { ...s, status: finalStatus, marksObtained: payload.marksObtained, feedback: payload.feedback, evaluatedAt: new Date().toISOString() }
            : s
        ),
        notifications: [...newNotifs, ...prev.notifications],
        auditLogs: appendLog(prev, 'SUBMISSION_EVALUATED', 'submission', `Evaluated ${stu?.fullName}'s "${asg?.title}" (${payload.marksObtained}/${asg?.maxMarks}).`, submissionId),
      };
    });
    toast.success('Evaluation saved & parent/student notified.');
  }, []);

  // ---------- EXAMS & MARKS ----------
  const createExam: AppContextValue['createExam'] = useCallback((payload) => {
    const id = uid('ex');
    setState((prev) => ({
      ...prev,
      exams: [{ ...payload, id }, ...prev.exams],
      auditLogs: appendLog(prev, 'EXAM_CREATED', 'exam', `Scheduled exam "${payload.title}" (${payload.maxMarks} marks).`, id),
    }));
    toast.success(`Examination "${payload.title}" created.`);
    return id;
  }, []);

  const saveExamMarks: AppContextValue['saveExamMarks'] = useCallback((examId, entries) => {
    setState((prev) => {
      let nextMarks = [...prev.examMarks];
      const nowIso = new Date().toISOString();
      Object.entries(entries).forEach(([studentId, val]) => {
        const idx = nextMarks.findIndex((m) => m.examId === examId && m.studentId === studentId);
        const row = {
          id: idx >= 0 ? nextMarks[idx].id : `mk-${examId}-${studentId}`,
          examId, studentId, marksObtained: val.marks, teacherRemark: val.remark, enteredAt: nowIso,
        };
        if (idx >= 0) nextMarks[idx] = row;
        else nextMarks.push(row);
      });
      return {
        ...prev,
        examMarks: nextMarks,
        auditLogs: appendLog(prev, 'EXAM_MARKS_SAVED', 'exam', `Saved marks for ${Object.keys(entries).length} students.`, examId),
      };
    });
    toast.success('Marks saved.');
  }, []);

  const publishExamResults: AppContextValue['publishExamResults'] = useCallback((examId) => {
    setState((prev) => {
      const ex = prev.exams.find((e) => e.id === examId);
      if (!ex) return prev;
      const batch = prev.batches.find((b) => b.id === ex.batchId);
      const subject = prev.subjects.find((s) => s.id === ex.subjectId);
      const batchStudents = prev.students.filter((s) => s.batchId === ex.batchId);
      const msg = POLITE_TEMPLATES.examPublished({
        examTitle: ex.title, batchName: batch?.name || '', subjectName: subject?.name || '',
      });
      const notifs: NotificationItem[] = [
        ...batchStudents.slice(0, 20).map((stu) => ({
          id: uid('not'), recipientRole: 'student' as UserRole, recipientId: stu.id,
          title: `Result Published: ${ex.title}`, message: msg, category: 'exam' as const,
          channel: 'in_app' as NotificationChannel, deliveryStatus: 'delivered' as const, isRead: false, createdAt: new Date().toISOString(),
        })),
        ...Array.from(new Set(batchStudents.map((s) => s.parentId))).slice(0, 20).map((pid) => ({
          id: uid('not'), recipientRole: 'parent' as UserRole, recipientId: pid,
          title: `Marks Published: ${ex.title}`, message: msg, category: 'exam' as const,
          channel: 'whatsapp' as NotificationChannel, deliveryStatus: 'simulated' as const, isRead: false, createdAt: new Date().toISOString(),
        })),
      ];
      return {
        ...prev,
        exams: prev.exams.map((e) => (e.id === examId ? { ...e, isPublished: true } : e)),
        notifications: [...notifs, ...prev.notifications],
        auditLogs: appendLog(prev, 'RESULTS_PUBLISHED', 'exam', `Published "${ex.title}" results to students and parents.`, examId),
      };
    });
    toast.success('Results published! Report cards updated for students and parents.');
  }, []);

  // ---------- FEES & PAYMENTS ----------
  const createFeeInvoice: AppContextValue['createFeeInvoice'] = useCallback((payload) => {
    setState((prev) => {
      const inv: FeeInvoice = {
        ...payload,
        id: uid('inv'),
        invoiceNo: `BSA-INV-${5100 + prev.feeInvoices.length}`,
        remindersSent: 0,
      };
      return {
        ...prev,
        feeInvoices: [inv, ...prev.feeInvoices],
        auditLogs: appendLog(prev, 'INVOICE_CREATED', 'fee_invoice', `Generated ${inv.invoiceNo} (${formatINR(inv.amount)}).`, inv.id),
      };
    });
    toast.success('Fee invoice generated.');
  }, []);

  const sendFeeReminder = useCallback((invoiceId: string, channel: NotificationChannel = 'whatsapp') => {
    setState((prev) => {
      const inv = prev.feeInvoices.find((i) => i.id === invoiceId);
      if (!inv) return prev;
      const stu = prev.students.find((s) => s.id === inv.studentId);
      if (!stu) return prev;
      const bal = getInvoiceBalance(inv);
      const body = POLITE_TEMPLATES.feeReminder({
        studentName: stu.fullName,
        invoiceNo: inv.invoiceNo,
        balanceLabel: formatINR(bal),
        dueDate: formatDateShort(inv.dueDate),
      });
      return {
        ...prev,
        feeInvoices: prev.feeInvoices.map((i) =>
          i.id === invoiceId ? { ...i, remindersSent: i.remindersSent + 1, lastReminderAt: new Date().toISOString() } : i
        ),
        notifications: [
          {
            id: uid('not'), recipientRole: 'parent', recipientId: stu.parentId,
            title: `Gentle Fee Reminder — ${stu.fullName}`, message: body,
            category: 'fees', channel, deliveryStatus: 'simulated', isRead: false, createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: appendLog(prev, 'FEE_REMINDER_SENT', 'fee_invoice', `Simulated ${channel} reminder for ${inv.invoiceNo} (${stu.fullName}).`, invoiceId),
      };
    });
    toast.success(`Polite fee reminder simulated via ${channel.toUpperCase()}.`);
  }, []);

  const simulateFeePayment: AppContextValue['simulateFeePayment'] = useCallback((invoiceId, amount, mode) => {
    let createdPayment: FeePayment | null = null;
    setState((prev) => {
      const inv = prev.feeInvoices.find((i) => i.id === invoiceId);
      if (!inv) return prev;
      const stu = prev.students.find((s) => s.id === inv.studentId);
      if (!stu) return prev;
      const net = getInvoiceNet(inv);
      const safeAmt = Math.min(amount, Math.max(0, net - inv.paidAmount));
      if (safeAmt <= 0) return prev;

      const newPaid = inv.paidAmount + safeAmt;
      const newStatus: FeeInvoice['status'] = newPaid >= net ? 'paid' : 'partial';
      const payment: FeePayment = {
        id: uid('pay'),
        receiptNo: `BSA-REC-${9600 + prev.feePayments.length}`,
        invoiceId: inv.id,
        studentId: stu.id,
        amount: safeAmt,
        mode,
        transactionRef: `DEMO-TXN-${Math.floor(10000000 + Math.random() * 89999999)}`,
        paidAt: new Date().toISOString(),
        isDemo: true,
        recordedBy: prev.session?.name || 'Demo Payment Gateway',
      };
      createdPayment = payment;

      return {
        ...prev,
        feeInvoices: prev.feeInvoices.map((i) =>
          i.id === invoiceId ? { ...i, paidAmount: newPaid, status: newStatus } : i
        ),
        feePayments: [payment, ...prev.feePayments],
        notifications: [
          {
            id: uid('not'), recipientRole: 'parent', recipientId: stu.parentId,
            title: `Receipt Generated: ${payment.receiptNo}`,
            message: POLITE_TEMPLATES.feeReceipt({
              studentName: stu.fullName,
              receiptNo: payment.receiptNo,
              amountLabel: formatINR(safeAmt),
              mode,
            }),
            category: 'fees', channel: 'email', deliveryStatus: 'simulated', isRead: false, createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: appendLog(prev, 'DEMO_PAYMENT_RECORDED', 'fee_payment', `Simulated ${formatINR(safeAmt)} payment (${mode}) for ${inv.invoiceNo}. Receipt ${payment.receiptNo}.`, payment.id),
      };
    });
    if (createdPayment) {
      toast.success(`DEMO payment recorded! Receipt generated. (No real money transferred.)`);
    }
    return createdPayment;
  }, []);

  // ---------- LIVE & RECORDED CLASSES ----------
  const addLiveClass: AppContextValue['addLiveClass'] = useCallback((payload) => {
    setState((prev) => ({
      ...prev,
      liveClasses: [{ ...payload, id: uid('live') }, ...prev.liveClasses],
      auditLogs: appendLog(prev, 'LIVE_CLASS_SCHEDULED', 'live_class', `Scheduled "${payload.title}" (${payload.provider}).`),
    }));
    toast.success('Live session scheduled.');
  }, []);

  const updateLiveClassStatus = useCallback((id: string, status: LiveClass['status']) => {
    setState((prev) => ({
      ...prev,
      liveClasses: prev.liveClasses.map((l) => (l.id === id ? { ...l, status } : l)),
    }));
    toast.success(`Live class marked ${status}.`);
  }, []);

  const addRecordedClass: AppContextValue['addRecordedClass'] = useCallback((payload) => {
    setState((prev) => {
      const rec: RecordedClass = { ...payload, id: uid('rec'), isSample: true };
      const subject = prev.subjects.find((s) => s.id === payload.subjectId);
      const batchStudents = prev.students.filter((s) => s.batchId === payload.batchId);
      const msg = POLITE_TEMPLATES.recordingUploaded({
        title: rec.title, subjectName: subject?.name || 'Subject', chapter: rec.chapterTitle,
      });
      return {
        ...prev,
        recordedClasses: [rec, ...prev.recordedClasses],
        notifications: [
          ...batchStudents.slice(0, 20).map((stu) => ({
            id: uid('not'), recipientRole: 'student' as UserRole, recipientId: stu.id,
            title: `New Catch-Up Lecture: ${rec.title}`, message: msg,
            category: 'recording' as const, channel: 'in_app' as NotificationChannel,
            deliveryStatus: 'delivered' as const, isRead: false, createdAt: new Date().toISOString(),
          })),
          ...prev.notifications,
        ],
        auditLogs: appendLog(prev, 'RECORDING_LINKED', 'recorded_class', `Uploaded sample recording "${rec.title}".`, rec.id),
      };
    });
    toast.success('Sample recorded class linked to Catch Up Learning.');
  }, []);

  const updateRecoveryWatch = useCallback((studentId: string, recordingId: string, watchPercent: number) => {
    setState((prev) => {
      const existing = prev.recoveryProgress.find((r) => r.studentId === studentId && r.recordingId === recordingId);
      const pct = Math.min(100, Math.max(0, Math.round(watchPercent)));
      const nowIso = new Date().toISOString();
      if (existing) {
        const nextCompleted = pct >= 90 && existing.quizCompleted;
        return {
          ...prev,
          recoveryProgress: prev.recoveryProgress.map((r) =>
            r.id === existing.id ? { ...r, watchPercent: pct, completed: nextCompleted, updatedAt: nowIso } : r
          ),
        };
      }
      return {
        ...prev,
        recoveryProgress: [
          { id: uid('rp'), studentId, recordingId, watchPercent: pct, quizCompleted: false, completed: false, updatedAt: nowIso },
          ...prev.recoveryProgress,
        ],
      };
    });
  }, []);

  const completeRecoveryQuiz = useCallback((studentId: string, recordingId: string, scorePercent: number) => {
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      const rec = prev.recordedClasses.find((r) => r.id === recordingId);
      const existing = prev.recoveryProgress.find((r) => r.studentId === studentId && r.recordingId === recordingId);
      const nowIso = new Date().toISOString();
      const nextProgress = existing
        ? prev.recoveryProgress.map((r) =>
            r.id === existing.id
              ? { ...r, watchPercent: Math.max(r.watchPercent, 100), quizCompleted: true, quizScore: scorePercent, completed: true, updatedAt: nowIso }
              : r
          )
        : [
            { id: uid('rp'), studentId, recordingId, watchPercent: 100, quizCompleted: true, quizScore: scorePercent, completed: true, updatedAt: nowIso },
            ...prev.recoveryProgress,
          ];
      const notifs = stu && rec
        ? [
            {
              id: uid('not'), recipientRole: 'parent' as UserRole, recipientId: stu.parentId,
              title: `Missed Class Recovered — ${stu.fullName}`,
              message: `${stu.fullName} completed catch-up lecture "${rec.title}" and scored ${scorePercent}% in the revision quiz.`,
              category: 'recording' as const, channel: 'whatsapp' as NotificationChannel,
              deliveryStatus: 'simulated' as const, isRead: false, createdAt: nowIso,
            },
            ...prev.notifications,
          ]
        : prev.notifications;
      return {
        ...prev,
        recoveryProgress: nextProgress,
        notifications: notifs,
        auditLogs: appendLog(prev, 'CATCHUP_QUIZ_COMPLETED', 'recovery_progress', `${stu?.fullName} completed revision quiz for "${rec?.title}" (${scorePercent}%).`, recordingId),
      };
    });
    toast.success(`Revision quiz completed (${scorePercent}%)! Recovery status updated for parents.`);
  }, []);

  // ---------- SYLLABUS & STUDY MATERIALS ----------
  const updateSyllabusStatus = useCallback((chapterId: string, status: SyllabusChapter['status']) => {
    setState((prev) => ({
      ...prev,
      syllabus: prev.syllabus.map((c) => (c.id === chapterId ? { ...c, status, updatedAt: TODAY_ISO } : c)),
    }));
    toast.success('Chapter status updated.');
  }, []);

  const toggleSyllabusTopic = useCallback((chapterId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      syllabus: prev.syllabus.map((c) => {
        if (c.id !== chapterId) return c;
        const topics = c.topics.map((t) => (t.id === topicId ? { ...t, completed: !t.completed } : t));
        const done = topics.filter((t) => t.completed).length;
        const status: SyllabusChapter['status'] =
          done === 0 ? 'not_started' : done === topics.length ? 'completed' : 'in_progress';
        return { ...c, topics, status, updatedAt: TODAY_ISO };
      }),
    }));
  }, []);

  const addStudyMaterial: AppContextValue['addStudyMaterial'] = useCallback((payload) => {
    setState((prev) => ({
      ...prev,
      studyMaterials: [{ ...payload, id: uid('mat'), uploadedAt: TODAY_ISO, downloads: 0 }, ...prev.studyMaterials],
      auditLogs: appendLog(prev, 'MATERIAL_UPLOADED', 'study_material', `Added "${payload.title}" (${payload.type}).`),
    }));
    toast.success('Study material published to repository.');
  }, []);

  const incrementMaterialDownload = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studyMaterials: prev.studyMaterials.map((m) => (m.id === id ? { ...m, downloads: m.downloads + 1 } : m)),
    }));
    toast.success('Sample document download simulated.');
  }, []);

  // ---------- COMMUNICATION, LEAVE & MESSAGES ----------
  const createAnnouncement: AppContextValue['createAnnouncement'] = useCallback((payload) => {
    setState((prev) => {
      const ann: Announcement = { ...payload, id: uid('ann'), createdAt: new Date().toISOString() };
      const roleTargets: UserRole[] =
        payload.audience === 'all'
          ? ['teacher', 'student', 'parent']
          : payload.audience === 'teachers'
            ? ['teacher']
            : payload.audience === 'parents'
              ? ['parent']
              : payload.audience === 'students'
                ? ['student']
                : ['student', 'parent'];
      const notifs: NotificationItem[] = roleTargets.map((r) => ({
        id: uid('not'),
        recipientRole: r,
        recipientId: 'all',
        title: `Announcement: ${ann.title}`,
        message: ann.body,
        category: 'announcement',
        channel: ann.priority === 'urgent' ? 'sms' : 'in_app',
        deliveryStatus: ann.priority === 'urgent' ? 'simulated' : 'delivered',
        isRead: false,
        createdAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        announcements: [ann, ...prev.announcements],
        notifications: [...notifs, ...prev.notifications],
        auditLogs: appendLog(prev, 'ANNOUNCEMENT_POSTED', 'announcement', `Broadcast "${ann.title}" to ${ann.audience}.`, ann.id),
      };
    });
    toast.success('Announcement broadcasted.');
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const retryNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, deliveryStatus: 'simulated' } : n)),
    }));
    toast.success('Notification delivery retried (simulated).');
  }, []);

  const toggleTemplateEnabled = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notificationTemplates: prev.notificationTemplates.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)),
    }));
  }, []);

  const submitLeaveRequest: AppContextValue['submitLeaveRequest'] = useCallback((payload) => {
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === payload.studentId);
      const batch = stu ? prev.batches.find((b) => b.id === stu.batchId) : undefined;
      return {
        ...prev,
        leaveRequests: [
          { id: uid('lv'), ...payload, status: 'pending', createdAt: new Date().toISOString() },
          ...prev.leaveRequests,
        ],
        notifications: [
          {
            id: uid('not'),
            recipientRole: 'teacher',
            recipientId: batch?.classTeacherId || 't-1',
            title: `Leave Request — ${stu?.fullName || 'Student'}`,
            message: `Parent requested leave (${formatDateShort(payload.fromDate)} to ${formatDateShort(payload.toDate)}): ${payload.reason}`,
            category: 'leave', channel: 'in_app', deliveryStatus: 'delivered', isRead: false, createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: appendLog(prev, 'LEAVE_REQUESTED', 'leave_request', `Leave requested for ${stu?.fullName}.`),
      };
    });
    toast.success('Leave request submitted to class teacher.');
  }, []);

  const reviewLeaveRequest = useCallback((id: string, approve: boolean) => {
    setState((prev) => {
      const req = prev.leaveRequests.find((l) => l.id === id);
      if (!req) return prev;
      return {
        ...prev,
        leaveRequests: prev.leaveRequests.map((l) =>
          l.id === id ? { ...l, status: approve ? 'approved' : 'rejected', reviewedBy: prev.session?.name || 'Admin' } : l
        ),
        notifications: [
          {
            id: uid('not'), recipientRole: 'parent', recipientId: req.parentId,
            title: `Leave Request ${approve ? 'Approved' : 'Declined'}`,
            message: `Your leave request (${formatDateShort(req.fromDate)} – ${formatDateShort(req.toDate)}) was ${approve ? 'approved' : 'declined'} by ${prev.session?.name || 'Academy'}.`,
            category: 'leave', channel: 'whatsapp', deliveryStatus: 'simulated', isRead: false, createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      };
    });
    toast.success(approve ? 'Leave approved & parent notified.' : 'Leave declined.');
  }, []);

  const sendMessage: AppContextValue['sendMessage'] = useCallback((payload) => {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, { id: uid('msg'), ...payload, createdAt: new Date().toISOString() }],
    }));
  }, []);

  const updateParentChannel = useCallback((parentId: string, channel: NotificationChannel, dndEnabled: boolean) => {
    setState((prev) => ({
      ...prev,
      parents: prev.parents.map((p) => (p.id === parentId ? { ...p, preferredChannel: channel, dndEnabled } : p)),
    }));
    toast.success('Notification preferences updated.');
  }, []);

  // ---------- DEMO CONTROL CENTRE INSTANT TRIGGERS ----------
  const triggerDemoAbsence = useCallback((studentId = 'stu-12com-18') => {
    markSessionAttendance({
      sessionId: `sess-12-com-${TODAY_ISO}`,
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      date: TODAY_ISO,
      statuses: { [studentId]: { status: 'absent', method: 'manual', remark: 'Demo Control Centre Trigger' } },
      lockAfter: false,
    });
  }, [markSessionAttendance]);

  const triggerDemoFeeReminder = useCallback((studentId = 'stu-12com-18') => {
    const inv = state.feeInvoices.find((i) => i.studentId === studentId && i.status !== 'paid');
    if (!inv) {
      toast.info('All invoices for this student are already paid.');
      return;
    }
    sendFeeReminder(inv.id, 'whatsapp');
  }, [state.feeInvoices, sendFeeReminder]);

  const triggerDemoAssignment = useCallback(() => {
    createAssignment({
      title: `Demo Board Drill — Company Accounts ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
      instructions: 'Solve Q1–Q5 on Pro-Rata Allotment and Forfeiture of Shares. Attach clean PDF scan.',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-30',
      maxMarks: 20,
      attachmentName: 'Share_Capital_Drill.pdf',
      attachmentType: 'PDF',
    });
  }, [createAssignment]);

  const triggerDemoPublishMarks = useCallback(() => {
    const draft = state.exams.find((e) => !e.isPublished);
    if (!draft) {
      toast.info('All existing examinations are already published.');
      return;
    }
    const batchStudents = state.students.filter((s) => s.batchId === draft.batchId);
    const entries: Record<string, { marks: number; remark: string }> = {};
    batchStudents.forEach((stu) => {
      const m = stu.id === 'stu-12com-18' ? 46 : Math.min(draft.maxMarks, Math.round(draft.maxMarks * (0.62 + (stu.rollNo % 7) * 0.05)));
      entries[stu.id] = { marks: m, remark: m >= draft.maxMarks * 0.8 ? 'Strong mastery of chapter concepts.' : 'Revise journal entries carefully.' };
    });
    saveExamMarks(draft.id, entries);
    publishExamResults(draft.id);
  }, [state.exams, state.students, saveExamMarks, publishExamResults]);

  const triggerDemoPayment = useCallback(() => {
    const inv = state.feeInvoices.find((i) => i.studentId === 'stu-12com-18' && i.status !== 'paid');
    if (!inv) {
      toast.info('Aarav Gupta’s December fee is already marked PAID.');
      return;
    }
    simulateFeePayment(inv.id, getInvoiceBalance(inv), 'UPI (Demo)');
  }, [state.feeInvoices, simulateFeePayment]);

  const triggerDemoRecording = useCallback(() => {
    addRecordedClass({
      title: 'Dissolution Edge Cases — Partner Loan & Reserve Fund',
      chapterTitle: 'Chapter 5: Dissolution of Partnership Firm',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      durationMinutes: 42,
      recordedDate: TODAY_ISO,
      description: 'Sample catch-up lecture generated via Demo Control Centre for missed-class recovery workflow.',
      notesFile: 'Dissolution_Loan_Notes.pdf',
      quiz: [
        {
          id: 'dq1',
          question: 'Accumulated reserves like General Reserve on dissolution are transferred to:',
          options: ['Realisation A/c', 'Partners Capital A/c (Old Ratio)', 'Bank A/c directly', 'Revaluation A/c'],
          correctIndex: 1,
        },
        {
          id: 'dq2',
          question: 'A partner’s loan to the firm is settled:',
          options: ['Before outside creditors', 'After outside creditors, before capital', 'After capital accounts', 'Ignored'],
          correctIndex: 1,
        },
      ],
    });
  }, [addRecordedClass]);

  // ---------- SELECTORS ----------
  const getStudentAttendanceStats = useCallback((studentId: string) => {
    const recs = state.attendanceRecords
      .filter((r) => r.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const total = recs.length;
    const present = recs.filter((r) => r.status === 'present').length;
    const late = recs.filter((r) => r.status === 'late').length;
    const absent = recs.filter((r) => r.status === 'absent').length;
    const leave = recs.filter((r) => r.status === 'leave').length;
    const attended = present + late;
    const percent = total > 0 ? Math.round((attended / total) * 100) : 100;
    let consecutiveAbsences = 0;
    for (const r of recs) {
      if (r.status === 'absent') consecutiveAbsences++;
      else break;
    }
    return { total, present, late, absent, leave, percent, consecutiveAbsences };
  }, [state.attendanceRecords]);

  const getBatchStudents = useCallback(
    (batchId: string) => state.students.filter((s) => s.batchId === batchId).sort((a, b) => a.rollNo - b.rollNo),
    [state.students]
  );

  const getVisibleNotifications = useCallback(() => {
    const sess = state.session;
    if (!sess) return [];
    if (sess.role === 'admin') return state.notifications.slice(0, 60);
    return state.notifications
      .filter((n) => {
        if (sess.role === 'student' && n.category === 'fees') return false;
        return n.recipientRole === sess.role && (n.recipientId === sess.userId || n.recipientId === 'all');
      })
      .slice(0, 50);
  }, [state.notifications, state.session]);

  const getUnreadCount = useCallback(
    () => getVisibleNotifications().filter((n) => !n.isRead).length,
    [getVisibleNotifications]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      loginAsRole,
      loginByEmail,
      registerDemoAccount,
      logout,
      switchParentChild,
      toggleDarkMode,
      resetDemoData,
      addStudent,
      updateStudent,
      toggleStudentActive,
      addTeacher,
      updateTeacher,
      addBatch,
      updateBatch,
      updateTimetableSlot,
      addTimetableSlot,
      markSessionAttendance,
      rotateSessionQr,
      submitStudentQrScan,
      reviewPendingQrScan,
      submitCorrectionRequest,
      reviewCorrectionRequest,
      updateAttendanceRules,
      createAssignment,
      submitAssignment,
      evaluateSubmission,
      createExam,
      saveExamMarks,
      publishExamResults,
      createFeeInvoice,
      sendFeeReminder,
      simulateFeePayment,
      addLiveClass,
      updateLiveClassStatus,
      addRecordedClass,
      updateRecoveryWatch,
      completeRecoveryQuiz,
      updateSyllabusStatus,
      toggleSyllabusTopic,
      addStudyMaterial,
      incrementMaterialDownload,
      createAnnouncement,
      markNotificationRead,
      markAllNotificationsRead,
      retryNotification,
      toggleTemplateEnabled,
      submitLeaveRequest,
      reviewLeaveRequest,
      sendMessage,
      updateParentChannel,
      triggerDemoAbsence,
      triggerDemoFeeReminder,
      triggerDemoAssignment,
      triggerDemoPublishMarks,
      triggerDemoPayment,
      triggerDemoRecording,
      getStudentAttendanceStats,
      getBatchStudents,
      getVisibleNotifications,
      getUnreadCount,
    }),
    [
      state, loginAsRole, loginByEmail, registerDemoAccount, logout, switchParentChild, toggleDarkMode, resetDemoData,
      addStudent, updateStudent, toggleStudentActive, addTeacher, updateTeacher,
      addBatch, updateBatch, updateTimetableSlot, addTimetableSlot,
      markSessionAttendance, rotateSessionQr, submitStudentQrScan, reviewPendingQrScan,
      submitCorrectionRequest, reviewCorrectionRequest, updateAttendanceRules,
      createAssignment, submitAssignment, evaluateSubmission,
      createExam, saveExamMarks, publishExamResults,
      createFeeInvoice, sendFeeReminder, simulateFeePayment,
      addLiveClass, updateLiveClassStatus, addRecordedClass, updateRecoveryWatch, completeRecoveryQuiz,
      updateSyllabusStatus, toggleSyllabusTopic, addStudyMaterial, incrementMaterialDownload,
      createAnnouncement, markNotificationRead, markAllNotificationsRead, retryNotification,
      toggleTemplateEnabled, submitLeaveRequest, reviewLeaveRequest, sendMessage, updateParentChannel,
      triggerDemoAbsence, triggerDemoFeeReminder, triggerDemoAssignment, triggerDemoPublishMarks,
      triggerDemoPayment, triggerDemoRecording, getStudentAttendanceStats, getBatchStudents,
      getVisibleNotifications, getUnreadCount,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
