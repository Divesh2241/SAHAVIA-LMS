export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';
export type AttendanceMethod = 'manual' | 'qr' | 'biometric' | 'rfid';
export type FeeStatus = 'paid' | 'partial' | 'pending' | 'overdue';
export type SubmissionStatus = 'pending' | 'submitted' | 'late' | 'evaluated' | 'returned';
export type NotificationChannel = 'in_app' | 'email' | 'whatsapp' | 'sms' | 'push';
export type DeliveryStatus = 'delivered' | 'simulated' | 'queued' | 'failed';
export type Stream = 'Foundation' | 'Science' | 'Commerce';

export interface AuthSession {
  role: UserRole;
  userId: string; // 'admin-1', teacherId, studentId, or parentId
  name: string;
  email: string;
  subtitle: string;
  activeChildId?: string; // for parents with multiple children
}

export interface Batch {
  id: string;
  name: string;
  code: string;
  classLevel: 9 | 10 | 11 | 12;
  stream: Stream;
  room: string;
  scheduleSummary: string;
  capacity: number;
  classTeacherId: string;
  subjectIds: string[];
  academicYear: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  classLevel: 9 | 10 | 11 | 12;
  stream: Stream;
  department: string;
  weeklyLectures: number;
}

export interface Teacher {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  qualification: string;
  experienceYears: number;
  subjectIds: string[];
  batchIds: string[];
  monthlyWorkloadHours: number;
  performanceRating: number;
  isActive: boolean;
  joinedOn: string;
}

export interface Parent {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  occupation: string;
  address: string;
  preferredChannel: NotificationChannel;
  childIds: string[];
  dndEnabled: boolean;
}

export interface StudentDocument {
  id: string;
  title: string;
  docType: 'ID Proof' | 'Transfer Certificate' | 'Marksheet' | 'Photo' | 'Medical' | 'Fee Concession';
  uploadedAt: string;
  verified: boolean;
}

export interface Student {
  id: string;
  admissionNo: string;
  rollNo: number;
  fullName: string;
  email: string;
  phone: string;
  gender: 'M' | 'F';
  dob: string;
  classLevel: 9 | 10 | 11 | 12;
  batchId: string;
  parentId: string;
  subjectIds: string[];
  bloodGroup: string;
  address: string;
  joinedOn: string;
  isActive: boolean;
  scholarshipPercent: number;
  documents: StudentDocument[];
}

export interface TimetableSlot {
  id: string;
  batchId: string;
  subjectId: string;
  teacherId: string;
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6; // Mon=1 .. Sat=6
  startTime: string; // '08:30'
  endTime: string;   // '09:45'
  room: string;
  topicHint: string;
  isLiveEnabled: boolean;
  meetingProvider?: 'Google Meet' | 'Zoom';
  rescheduledNote?: string;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  batchId: string;
  subjectId: string;
  teacherId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  method: AttendanceMethod;
  remark?: string;
  markedAt: string;
  markedBy: string;
  verified: boolean;
}

export interface AttendanceSessionMeta {
  id: string;
  batchId: string;
  subjectId: string;
  teacherId: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  isLocked: boolean;
  lockedAt?: string;
  qrToken?: string;
  qrExpiresAt?: string;
}

export interface PendingQrScan {
  id: string;
  sessionId: string;
  studentId: string;
  studentName: string;
  rollNo: number;
  scannedAt: string;
  token: string;
  deviceLabel: string;
}

export interface AttendanceCorrectionRequest {
  id: string;
  recordId: string;
  studentId: string;
  batchId: string;
  subjectId: string;
  date: string;
  previousStatus: AttendanceStatus;
  requestedStatus: AttendanceStatus;
  reason: string;
  requestedBy: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
}

export interface AttendanceRuleConfig {
  alertOnFirstAbsence: boolean;
  alertOnConsecutiveAbsence: boolean;
  consecutiveThreshold: number;
  alertOnRepeatedAbsence: boolean;
  repeatedMonthlyThreshold: number;
  alertBelow75: boolean;
  alertBelow65: boolean;
  autoLockMinutesAfterEnd: number;
}

export interface BiometricDevice {
  id: string;
  name: string;
  location: string;
  protocol: 'ZKTeco TCP/IP' | 'RFID NFC-13.56MHz' | 'Hikvision HTTP Webhook';
  status: 'demo-standby' | 'offline';
  lastHeartbeat: string;
  mappedRooms: string[];
}

export interface Assignment {
  id: string;
  title: string;
  instructions: string;
  batchId: string;
  subjectId: string;
  teacherId: string;
  targetType: 'batch' | 'selected' | 'individual';
  targetStudentIds: string[];
  dueDate: string; // YYYY-MM-DD
  maxMarks: number;
  attachmentName?: string;
  attachmentType?: 'PDF' | 'DOCX' | 'Image' | 'Video';
  attachmentUrl?: string;
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  answerText?: string;
  fileName?: string;
  submittedAt?: string;
  marksObtained?: number;
  feedback?: string;
  evaluatedAt?: string;
}

export type ExamType =
  | 'Unit Test'
  | 'Weekly Test'
  | 'Monthly Assessment'
  | 'Half-Yearly'
  | 'Annual Exam'
  | 'Practical'
  | 'Mock Test';

export interface Exam {
  id: string;
  title: string;
  examType: ExamType;
  batchId: string;
  subjectId: string;
  teacherId: string;
  examDate: string;
  maxMarks: number;
  passingMarks: number;
  isPublished: boolean;
  syllabusNote?: string;
}

export interface ExamMark {
  id: string;
  examId: string;
  studentId: string;
  marksObtained: number;
  teacherRemark?: string;
  enteredAt: string;
}

export interface FeeStructure {
  id: string;
  classLevel: 9 | 10 | 11 | 12;
  stream: Stream;
  monthlyFee: number;
  quarterlyFee: number;
  annualFee: number;
  admissionFee: number;
  examFee: number;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  batchId: string;
  title: string;
  planType: 'monthly' | 'quarterly' | 'annual' | 'custom';
  amount: number;
  discount: number;
  scholarship: number;
  lateFee: number;
  paidAmount: number;
  dueDate: string;
  status: FeeStatus;
  remindersSent: number;
  lastReminderAt?: string;
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  invoiceId: string;
  studentId: string;
  amount: number;
  mode: 'UPI (Demo)' | 'Card (Demo)' | 'Net Banking (Demo)' | 'Cash (Counter)' | 'Cheque';
  transactionRef: string;
  paidAt: string;
  isDemo: true;
  recordedBy: string;
}

export interface LiveClass {
  id: string;
  title: string;
  batchId: string;
  subjectId: string;
  teacherId: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  provider: 'Google Meet' | 'Zoom';
  meetingUrl: string;
  status: 'upcoming' | 'live' | 'ended';
  chapterHint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface RecordedClass {
  id: string;
  title: string;
  chapterTitle: string;
  batchId: string;
  subjectId: string;
  teacherId: string;
  durationMinutes: number;
  recordedDate: string;
  description: string;
  notesFile: string;
  isSample: true;
  quiz: QuizQuestion[];
}

export interface RecoveryProgress {
  id: string;
  studentId: string;
  recordingId: string;
  watchPercent: number;
  quizCompleted: boolean;
  quizScore?: number;
  completed: boolean;
  updatedAt: string;
}

export interface SyllabusChapter {
  id: string;
  classLevel: 9 | 10 | 11 | 12;
  subjectId: string;
  batchId: string;
  unitName: string;
  chapterNo: number;
  title: string;
  topics: { id: string; name: string; completed: boolean }[];
  status: 'not_started' | 'in_progress' | 'completed' | 'revised';
  notesAttachment?: string;
  lectureLinkedId?: string;
  updatedAt: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subjectId: string;
  classLevel: 9 | 10 | 11 | 12;
  batchId?: string;
  type: 'PDF Notes' | 'Formula Sheet' | 'PYQ Paper' | 'Presentation' | 'Worksheet';
  sizeLabel: string;
  uploadedBy: string;
  uploadedAt: string;
  downloads: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'all' | 'teachers' | 'students' | 'parents' | 'batch';
  targetBatchId?: string;
  priority: 'normal' | 'important' | 'urgent';
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientRole: UserRole;
  recipientId: string; // 'all' or specific id
  title: string;
  message: string;
  category:
    | 'attendance'
    | 'homework'
    | 'exam'
    | 'fees'
    | 'timetable'
    | 'recording'
    | 'announcement'
    | 'leave';
  channel: NotificationChannel;
  deliveryStatus: DeliveryStatus;
  isRead: boolean;
  createdAt: string;
  meta?: Record<string, string | number>;
}

export interface NotificationTemplate {
  id: string;
  key: string;
  label: string;
  channel: NotificationChannel;
  enabled: boolean;
  subject: string;
  body: string;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  parentId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
}

export interface MessageThreadItem {
  id: string;
  parentId: string;
  studentId: string;
  teacherId: string;
  senderRole: 'parent' | 'teacher';
  senderName: string;
  body: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'exam' | 'holiday' | 'ptm' | 'deadline' | 'event';
  batchLabel: string;
  description: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  createdAt: string;
}

export interface CampusState {
  version: number;
  session: AuthSession | null;
  darkMode: boolean;
  batches: Batch[];
  subjects: Subject[];
  teachers: Teacher[];
  parents: Parent[];
  students: Student[];
  timetable: TimetableSlot[];
  attendanceSessions: AttendanceSessionMeta[];
  attendanceRecords: AttendanceRecord[];
  pendingQrScans: PendingQrScan[];
  attendanceCorrections: AttendanceCorrectionRequest[];
  attendanceRules: AttendanceRuleConfig;
  biometricDevices: BiometricDevice[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  exams: Exam[];
  examMarks: ExamMark[];
  feeStructures: FeeStructure[];
  feeInvoices: FeeInvoice[];
  feePayments: FeePayment[];
  liveClasses: LiveClass[];
  recordedClasses: RecordedClass[];
  recoveryProgress: RecoveryProgress[];
  syllabus: SyllabusChapter[];
  studyMaterials: StudyMaterial[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  notificationTemplates: NotificationTemplate[];
  leaveRequests: LeaveRequest[];
  messages: MessageThreadItem[];
  calendarEvents: CalendarEvent[];
  auditLogs: AuditLog[];
}
