export type TmsRole = 'admin' | 'teacher' | 'student' | 'parent';
export type TmsAttendanceStatus = 'present' | 'absent' | 'late' | 'leave';
export type TmsFeeStatus = 'paid' | 'partial' | 'pending' | 'overdue';
export type TmsSlotKind = 'regular' | 'extra' | 'rescheduled' | 'cancelled';

export interface TmsTimetableSlot {
  id: string;
  batchId: string;
  targetScope: 'batch' | 'individual';
  targetStudentIds?: string[];
  /** YYYY-MM-DD — set for extra classes or date-specific changes */
  date?: string;
  /** 0=Sun..6=Sat — set for recurring weekly classes */
  dayOfWeek?: number;
  startTime: string;
  endTime: string;
  subject: string;
  teacher: string;
  room: string;
  topic: string;
  kind: TmsSlotKind;
  originalTime?: string;
  note?: string;
  createdBy: string;
}

export interface TmsBatch {
  id: string;
  code: string;
  name: string;
  classLevel: 11 | 12;
  stream: 'Commerce' | 'Science';
  timing: string;
  room: string;
  teacherName: string;
  monthlyFee: number;
}

export interface TmsStudent {
  id: string;
  rollNo: number;
  admissionNo: string;
  fullName: string;
  email: string;
  classLevel: 11 | 12;
  batchId: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  monthlyFee: number;
  feePaid: number;
  feeStatus: TmsFeeStatus;
  feeDueDate: string;
  lastPaidDate?: string;
  lastPaymentMode?: string;
  receiptNo?: string;
  remindersSent: number;
}

export interface TmsAttendanceEntry {
  studentId: string;
  date: string; // YYYY-MM-DD
  status: TmsAttendanceStatus;
  arrivalTime?: string; // e.g. '08:32 AM' — "banda aya kab aya"
  markedBy: string;
  sharedWithParent: boolean;
  sharedAt?: string;
}

export interface TmsHomework {
  id: string;
  title: string;
  subject: string;
  batchId: string;
  dueDate: string;
  instructions: string;
  attachment?: string;
  teacherName: string;
  createdAt: string;
}

export interface TmsHomeworkSubmission {
  homeworkId: string;
  studentId: string;
  submitted: boolean;
  answerNote?: string;
  submittedAt?: string;
  marks?: number;
}

export interface TmsResult {
  id: string;
  testTitle: string;
  subject: string;
  batchId: string;
  date: string;
  maxMarks: number;
  published: boolean;
  marks: Record<string, number>; // studentId -> marks obtained
}

export interface TmsMediaItem {
  id: string;
  kind: 'live' | 'recording' | 'notes';
  title: string;
  subject: string;
  batchId: string;
  date: string;
  timingOrSize: string; // e.g. '05:00 PM – 06:00 PM' or '44 min' or '2.4 MB PDF'
  teacherName: string;
  description: string;
  linkLabel: string;
  status?: 'live' | 'upcoming' | 'ready';
}

export interface TmsNotice {
  id: string;
  title: string;
  body: string;
  authorName: string;
  authorRole: 'admin' | 'teacher';
  audience: 'all' | 'parents' | 'batch-12-com' | 'batch-12-sci' | 'batch-11-com' | 'batch-11-sci';
  createdAt: string;
}

export interface TmsLeaveRequest {
  id: string;
  studentId: string;
  parentName: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
}

export interface TmsAlertLog {
  id: string;
  studentId?: string;
  parentName: string;
  parentPhone: string;
  type: 'absence' | 'fee' | 'notice' | 'result' | 'leave' | 'schedule';
  message: string;
  sentAt: string;
  channel: 'WhatsApp (Demo)' | 'SMS (Demo)' | 'In-App';
}

export interface TmsState {
  version: number;
  activeRole: TmsRole;
  activeStudentId: string; // default Aarav Gupta
  batches: TmsBatch[];
  students: TmsStudent[];
  attendance: TmsAttendanceEntry[];
  homework: TmsHomework[];
  submissions: TmsHomeworkSubmission[];
  results: TmsResult[];
  media: TmsMediaItem[];
  notices: TmsNotice[];
  leaves: TmsLeaveRequest[];
  alerts: TmsAlertLog[];
  timetable: TmsTimetableSlot[];
}

export const TMS_TODAY = '2026-12-26';

export const TMS_UPCOMING_DAYS = [
  { date: '2026-12-26', dayShort: 'Sat', dayNum: '26', month: 'Dec', dow: 6, isToday: true },
  { date: '2026-12-28', dayShort: 'Mon', dayNum: '28', month: 'Dec', dow: 1, isToday: false },
  { date: '2026-12-29', dayShort: 'Tue', dayNum: '29', month: 'Dec', dow: 2, isToday: false },
  { date: '2026-12-30', dayShort: 'Wed', dayNum: '30', month: 'Dec', dow: 3, isToday: false },
  { date: '2026-12-31', dayShort: 'Thu', dayNum: '31', month: 'Dec', dow: 4, isToday: false },
];

export function getDayOfWeekFromIso(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getDay();
}

export function getSlotsForStudentOnDate(
  timetable: TmsTimetableSlot[],
  studentId: string,
  batchId: string,
  isoDate: string
): TmsTimetableSlot[] {
  const dow = getDayOfWeekFromIso(isoDate);
  const specific = timetable.filter((sl) => {
    if (sl.date !== isoDate) return false;
    if (sl.targetScope === 'individual') return Boolean(sl.targetStudentIds?.includes(studentId));
    return sl.batchId === batchId;
  });
  const recurring = timetable.filter(
    (sl) =>
      !sl.date &&
      sl.targetScope === 'batch' &&
      sl.batchId === batchId &&
      sl.dayOfWeek === dow
  );
  // Hide recurring slot if a date-specific rescheduled/cancelled override exists for same subject
  const overriddenSubjects = new Set(
    specific.filter((s) => s.kind === 'rescheduled' || s.kind === 'cancelled').map((s) => s.subject)
  );
  const merged = [...recurring.filter((r) => !overriddenSubjects.has(r.subject)), ...specific];
  return merged.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

export function timeToMinutes(t: string): number {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return 0;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  return h * 60 + Number(m[2]);
}

export function isFeeNotice(n: TmsNotice): boolean {
  return n.audience === 'parents' || /\bfee(s)?\b|\btuition fee\b|\binstallment\b/i.test(n.title);
}

export function getVisibleNoticesForRole(notices: TmsNotice[], role: TmsRole, batchId?: string): TmsNotice[] {
  return notices.filter((n) => {
    if (role === 'student') {
      if (isFeeNotice(n)) return false;
      return n.audience === 'all' || (batchId ? n.audience === batchId : true);
    }
    if (role === 'parent') {
      return n.audience === 'all' || n.audience === 'parents' || (batchId ? n.audience === batchId : true);
    }
    return true;
  });
}

export interface TmsClassSlot {
  id: string;
  batchId: string;
  time: string;
  subject: string;
  teacher: string;
  room: string;
  topic: string;
}

export const TMS_TODAY_CLASSES: TmsClassSlot[] = [
  { id: 'tc-1', batchId: 'batch-12-com', time: '08:30 AM – 09:30 AM', subject: 'Accountancy', teacher: 'Ashish Rathi', room: 'Room 1', topic: 'Dissolution of Partnership Firm' },
  { id: 'tc-2', batchId: 'batch-12-com', time: '09:40 AM – 10:40 AM', subject: 'Business Studies', teacher: 'Neha Malhotra', room: 'Room 1', topic: 'Planning & Organising' },
  { id: 'tc-3', batchId: 'batch-12-com', time: '10:50 AM – 11:45 AM', subject: 'Economics', teacher: 'Sandeep Hooda', room: 'Room 1', topic: 'National Income Numericals' },
  { id: 'tc-4', batchId: 'batch-12-sci', time: '08:30 AM – 09:45 AM', subject: 'Physics', teacher: 'Vishal', room: 'Room 2', topic: 'Electrostatics & Gauss Law' },
  { id: 'tc-5', batchId: 'batch-12-sci', time: '10:00 AM – 11:15 AM', subject: 'Chemistry', teacher: 'Rajeev Khatri', room: 'Room 2', topic: 'Chemical Kinetics' },
  { id: 'tc-6', batchId: 'batch-11-com', time: '03:00 PM – 04:10 PM', subject: 'Accountancy', teacher: 'Neha Malhotra', room: 'Room 1', topic: 'Trial Balance & Suspense' },
  { id: 'tc-7', batchId: 'batch-11-com', time: '04:20 PM – 05:30 PM', subject: 'Economics', teacher: 'Sandeep Hooda', room: 'Room 1', topic: 'Consumer Equilibrium' },
  { id: 'tc-8', batchId: 'batch-11-sci', time: '03:30 PM – 04:45 PM', subject: 'Mathematics', teacher: 'Gourav Sharma', room: 'Room 2', topic: 'Trigonometric Limits' },
  { id: 'tc-9', batchId: 'batch-11-sci', time: '05:00 PM – 06:15 PM', subject: 'Physics', teacher: 'Vishal', room: 'Room 2', topic: 'Laws of Motion' },
];

export const TMS_CALENDAR_DAYS = [
  { date: '2026-12-21', label: 'Mon', day: '21' },
  { date: '2026-12-22', label: 'Tue', day: '22' },
  { date: '2026-12-23', label: 'Wed', day: '23' },
  { date: '2026-12-24', label: 'Thu', day: '24' },
  { date: '2026-12-25', label: 'Fri', day: '25' },
  { date: '2026-12-26', label: 'Sat', day: '26' },
];

const FIRST_BOYS = [
  'Aarav', 'Rohan', 'Aditya', 'Kabir', 'Arjun', 'Vivaan', 'Manav', 'Dev', 'Karan', 'Yash',
  'Harsh', 'Lakshay', 'Nikhil', 'Pranav', 'Dhruv', 'Raghav', 'Kartik', 'Tushar', 'Varun', 'Mayank',
  'Aryan', 'Piyush', 'Gautam', 'Ritvik', 'Harshit',
];
const FIRST_GIRLS = [
  'Ananya', 'Diya', 'Priya', 'Sneha', 'Kavya', 'Riya', 'Ishita', 'Mehak', 'Nandini', 'Tanvi',
  'Shruti', 'Sanya', 'Khushi', 'Muskan', 'Avni', 'Simran', 'Kritika', 'Bhavya', 'Vanshika', 'Palak',
  'Aditi', 'Gargi', 'Paridhi', 'Manya', 'Rashi',
];
const SURNAMES = [
  'Gupta', 'Sharma', 'Verma', 'Malik', 'Hooda', 'Aggarwal', 'Bansal', 'Khatri', 'Mittal', 'Rathi',
  'Goel', 'Dahiya', 'Saini', 'Kamboj', 'Chauhan', 'Jain', 'Kapoor', 'Arora', 'Garg', 'Singla',
];
const PARENT_FIRST = [
  'Rajesh', 'Suresh', 'Mahesh', 'Pankaj', 'Amit', 'Deepak', 'Vikas', 'Sunil', 'Ramesh', 'Dinesh',
  'Neeru', 'Kavita', 'Seema', 'Ritu', 'Pooja', 'Meera', 'Rekha', 'Geeta', 'Anita', 'Suman',
];

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createTmsSeedState(): TmsState {
  const rand = rng(11122026);

  const batches: TmsBatch[] = [
    { id: 'batch-12-com', code: '12-COM', name: 'Class 12 Commerce', classLevel: 12, stream: 'Commerce', timing: '08:30 AM – 11:30 AM', room: 'Room 1', teacherName: 'Ashish Rathi', monthlyFee: 3500 },
    { id: 'batch-12-sci', code: '12-SCI', name: 'Class 12 Science', classLevel: 12, stream: 'Science', timing: '08:30 AM – 12:00 PM', room: 'Room 2', teacherName: 'Vishal', monthlyFee: 4200 },
    { id: 'batch-11-com', code: '11-COM', name: 'Class 11 Commerce', classLevel: 11, stream: 'Commerce', timing: '03:00 PM – 05:30 PM', room: 'Room 1', teacherName: 'Neha Malhotra', monthlyFee: 3000 },
    { id: 'batch-11-sci', code: '11-SCI', name: 'Class 11 Science', classLevel: 11, stream: 'Science', timing: '03:30 PM – 06:15 PM', room: 'Room 2', teacherName: 'Gourav Sharma', monthlyFee: 3800 },
  ];

  // Exactly 100 students (25 per batch × 4 batches = 100 tuition students, Classes 11–12 only!)
  const students: TmsStudent[] = [];
  let seq = 1;
  const usedNames = new Set<string>(['Aarav Gupta']);

  batches.forEach((b) => {
    for (let roll = 1; roll <= 25; roll++) {
      const isAarav = b.id === 'batch-12-com' && roll === 18;
      const sid = isAarav ? 'tms-stu-18' : `tms-stu-${String(seq).padStart(3, '0')}`;
      let fullName = 'Aarav Gupta';
      if (!isAarav) {
        const pool = roll % 2 === 0 ? FIRST_GIRLS : FIRST_BOYS;
        for (let k = 0; k < 20; k++) {
          const cand = `${pool[Math.floor(rand() * pool.length)]} ${SURNAMES[Math.floor(rand() * SURNAMES.length)]}`;
          if (!usedNames.has(cand)) {
            usedNames.add(cand);
            fullName = cand;
            break;
          }
        }
      }
      const ln = fullName.split(' ')[1] || 'Sharma';
      const parentName = isAarav ? 'Sunita Gupta' : `${PARENT_FIRST[Math.floor(rand() * PARENT_FIRST.length)]} ${ln}`;
      const parentPhone = isAarav ? '+91 98130 77821' : `+91 981${Math.floor(10 + rand() * 89)} ${Math.floor(10000 + rand() * 89999)}`;

      // Fee status mix so owner sees realistic Fees Aayi / Partial / Pending / Overdue right away!
      let feeStatus: TmsFeeStatus = 'paid';
      let feePaid = b.monthlyFee;
      let feeDueDate = '2026-12-10';
      let lastPaidDate: string | undefined = '2026-12-06';
      let lastPaymentMode: string | undefined = rand() > 0.45 ? 'UPI' : 'Cash';
      let receiptNo: string | undefined = `BSA-T-${2400 + seq}`;
      let remindersSent = 0;

      if (isAarav) {
        feeStatus = 'pending';
        feePaid = 0;
        feeDueDate = '2026-12-30';
        lastPaidDate = undefined;
        lastPaymentMode = undefined;
        receiptNo = undefined;
        remindersSent = 1;
      } else {
        const r = rand();
        if (r < 0.56) {
          feeStatus = 'paid';
          feePaid = b.monthlyFee;
        } else if (r < 0.70) {
          feeStatus = 'partial';
          feePaid = Math.round(b.monthlyFee * 0.5);
          remindersSent = 1;
        } else if (r < 0.87) {
          feeStatus = 'pending';
          feePaid = 0;
          feeDueDate = '2026-12-30';
          lastPaidDate = undefined;
          lastPaymentMode = undefined;
          receiptNo = undefined;
          remindersSent = 1;
        } else {
          feeStatus = 'overdue';
          feePaid = 0;
          feeDueDate = '2026-12-10';
          lastPaidDate = undefined;
          lastPaymentMode = undefined;
          receiptNo = undefined;
          remindersSent = 2;
        }
      }

      students.push({
        id: sid,
        rollNo: roll,
        admissionNo: isAarav ? 'BSA-12C-018' : `BSA-${b.code.replace('-', '')}-${String(roll).padStart(3, '0')}`,
        fullName,
        email: isAarav ? 'aarav.gupta@student.bsacademy.edu.in' : `${fullName.toLowerCase().replace(/\s+/g, '.')}.${seq}@student.bsacademy.edu.in`,
        classLevel: b.classLevel,
        batchId: b.id,
        parentName,
        parentPhone,
        parentEmail: isAarav ? 'sunita.gupta@parent.bsacademy.edu.in' : `${parentName.toLowerCase().replace(/\s+/g, '.')}.${seq}@parent.local`,
        monthlyFee: b.monthlyFee,
        feePaid,
        feeStatus,
        feeDueDate,
        lastPaidDate,
        lastPaymentMode,
        receiptNo,
        remindersSent,
      });
      seq++;
    }
  });

  // Seed 6 days of attendance with exact arrival timestamps ("banda aya kab aya")
  const attendance: TmsAttendanceEntry[] = [];
  const absentTodaySeed = new Set(['tms-stu-004', 'tms-stu-011', 'tms-stu-029', 'tms-stu-043', 'tms-stu-061', 'tms-stu-082']);
  const lateTodaySeed = new Set(['tms-stu-007', 'tms-stu-035', 'tms-stu-057', 'tms-stu-090']);

  TMS_CALENDAR_DAYS.forEach(({ date }) => {
    const isToday = date === TMS_TODAY;
    students.forEach((stu) => {
      const batch = batches.find((b) => b.id === stu.batchId)!;
      const isMorning = batch.classLevel === 12;
      const baseHour = isMorning ? 8 : batch.id === 'batch-11-com' ? 15 : 15;
      const baseMin = isMorning ? 25 : batch.id === 'batch-11-com' ? 0 : 25;

      let status: TmsAttendanceStatus = 'present';
      if (isToday) {
        if (absentTodaySeed.has(stu.id)) status = 'absent';
        else if (lateTodaySeed.has(stu.id)) status = 'late';
        else status = 'present';
      } else {
        const r = rand();
        if (stu.id === 'tms-stu-18' && date === '2026-12-22') status = 'absent';
        else if (r < 0.08) status = 'absent';
        else if (r < 0.14) status = 'late';
        else if (r < 0.16) status = 'leave';
      }

      let arrivalTime: string | undefined;
      if (status === 'present') {
        const mins = baseMin + Math.floor(rand() * 10);
        const h = baseHour + Math.floor(mins / 60);
        const m = mins % 60;
        const suffix = h >= 12 ? 'PM' : 'AM';
        const h12 = h > 12 ? h - 12 : h;
        arrivalTime = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
      } else if (status === 'late') {
        const mins = baseMin + 18 + Math.floor(rand() * 17);
        const h = baseHour + Math.floor(mins / 60);
        const m = mins % 60;
        const suffix = h >= 12 ? 'PM' : 'AM';
        const h12 = h > 12 ? h - 12 : h;
        arrivalTime = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
      }

      attendance.push({
        studentId: stu.id,
        date,
        status,
        arrivalTime,
        markedBy: batch.teacherName,
        sharedWithParent: !isToday && status === 'absent',
        sharedAt: !isToday && status === 'absent' ? `${date} 09:10 AM` : undefined,
      });
    });
  });

  const homework: TmsHomework[] = [
    {
      id: 'tms-hw-1', title: 'Partnership Dissolution — Practice Sheet 3', subject: 'Accountancy',
      batchId: 'batch-12-com', dueDate: '2026-12-28',
      instructions: 'Solve Questions 14–20 (Realisation A/c & Partner Capital A/c) neatly in register.',
      attachment: 'Dissolution_Sheet_3.pdf', teacherName: 'Ashish Rathi', createdAt: '2026-12-24',
    },
    {
      id: 'tms-hw-2', title: 'Macroeconomics — National Income Numericals', subject: 'Economics',
      batchId: 'batch-12-com', dueDate: '2026-12-29',
      instructions: 'Complete Expenditure vs Income method comparison sheet (5 board questions).',
      attachment: 'National_Income_PYQ.pdf', teacherName: 'Sandeep Hooda', createdAt: '2026-12-25',
    },
    {
      id: 'tms-hw-3', title: 'Gauss Law Numericals Set B', subject: 'Physics',
      batchId: 'batch-12-sci', dueDate: '2026-12-28',
      instructions: 'Attempt all 10 electric flux problems with proper SI units.',
      attachment: 'Gauss_Law_SetB.pdf', teacherName: 'Vishal', createdAt: '2026-12-24',
    },
    {
      id: 'tms-hw-4', title: 'Trial Balance & Suspense Account Drill', subject: 'Accountancy',
      batchId: 'batch-11-com', dueDate: '2026-12-29',
      instructions: 'Prepare Trial Balance from the 12 ledger balances provided.',
      attachment: 'Trial_Balance_Drill.pdf', teacherName: 'Neha Malhotra', createdAt: '2026-12-25',
    },
  ];

  const submissions: TmsHomeworkSubmission[] = [
    { homeworkId: 'tms-hw-2', studentId: 'tms-stu-18', submitted: true, answerNote: 'Completed all 5 questions in notebook.', submittedAt: '2026-12-25 07:40 PM', marks: 18 },
  ];

  const results: TmsResult[] = [
    {
      id: 'tms-res-1', testTitle: 'Accountancy Unit Test 2', subject: 'Accountancy',
      batchId: 'batch-12-com', date: '2026-12-19', maxMarks: 50, published: true,
      marks: Object.fromEntries(
        students.filter((s) => s.batchId === 'batch-12-com').map((s) => [
          s.id,
          s.id === 'tms-stu-18' ? 44 : Math.min(50, Math.round(28 + rand() * 21)),
        ])
      ),
    },
    {
      id: 'tms-res-2', testTitle: 'Business Studies Weekly Test 5', subject: 'Business Studies',
      batchId: 'batch-12-com', date: '2026-12-23', maxMarks: 40, published: true,
      marks: Object.fromEntries(
        students.filter((s) => s.batchId === 'batch-12-com').map((s) => [
          s.id,
          s.id === 'tms-stu-18' ? 35 : Math.min(40, Math.round(22 + rand() * 17)),
        ])
      ),
    },
    {
      id: 'tms-res-3', testTitle: 'Physics Electrostatics Test', subject: 'Physics',
      batchId: 'batch-12-sci', date: '2026-12-22', maxMarks: 50, published: true,
      marks: Object.fromEntries(
        students.filter((s) => s.batchId === 'batch-12-sci').map((s) => [s.id, Math.min(50, Math.round(26 + rand() * 22))])
      ),
    },
  ];

  const media: TmsMediaItem[] = [
    {
      id: 'tms-m-1', kind: 'live', title: 'Live Doubt Class — Dissolution Ledgers', subject: 'Accountancy',
      batchId: 'batch-12-com', date: TMS_TODAY, timingOrSize: '05:00 PM – 06:00 PM',
      teacherName: 'Ashish Rathi', description: 'Join live if you missed class or want Realisation A/c doubts cleared.',
      linkLabel: 'Join Live Class (Demo Preview)', status: 'live',
    },
    {
      id: 'tms-m-2', kind: 'recording', title: 'Missed Class Recording — Goodwill Valuation', subject: 'Accountancy',
      batchId: 'batch-12-com', date: '2026-12-22', timingOrSize: '46 min (Sample Video)',
      teacherName: 'Ashish Rathi', description: 'Complete recording of the 22 Dec lecture with solved board examples.',
      linkLabel: 'Watch Sample Recording', status: 'ready',
    },
    {
      id: 'tms-m-3', kind: 'notes', title: 'Goodwill & Dissolution Summary Notes', subject: 'Accountancy',
      batchId: 'batch-12-com', date: '2026-12-22', timingOrSize: '2.4 MB PDF',
      teacherName: 'Ashish Rathi', description: 'Printable formula sheet & journal entry format for fast revision.',
      linkLabel: 'Download Notes (Demo)', status: 'ready',
    },
    {
      id: 'tms-m-4', kind: 'recording', title: 'Missed Class Recording — Gauss Law Numericals', subject: 'Physics',
      batchId: 'batch-12-sci', date: '2026-12-24', timingOrSize: '52 min (Sample Video)',
      teacherName: 'Vishal', description: 'Step-by-step derivations and symmetry tricks for 5-mark board questions.',
      linkLabel: 'Watch Sample Recording', status: 'ready',
    },
    {
      id: 'tms-m-5', kind: 'notes', title: 'National Income Formula Sheet', subject: 'Economics',
      batchId: 'batch-12-com', date: '2026-12-20', timingOrSize: '1.1 MB PDF',
      teacherName: 'Sandeep Hooda', description: 'GDP, GNP, NDP conversions at a glance.',
      linkLabel: 'Download Notes (Demo)', status: 'ready',
    },
  ];

  const notices: TmsNotice[] = [
    {
      id: 'tms-n-1',
      title: 'January Pre-Board Mock Test Schedule',
      body: 'Classes 11 & 12 written mock tests start 05 Jan 2027. Reporting time 08:15 AM sharp at Sector 7 Karnal centre.',
      authorName: 'B.S. Academy Admin',
      authorRole: 'admin',
      audience: 'all',
      createdAt: '2026-12-25 04:30 PM',
    },
    {
      id: 'tms-n-2',
      title: 'December Tuition Fee Reminder',
      body: 'Kindly clear pending December tuition fees by 30 Dec 2026 at the desk or via online UPI receipt. Thank you for your cooperation.',
      authorName: 'B.S. Academy Admin',
      authorRole: 'admin',
      audience: 'parents',
      createdAt: '2026-12-24 11:00 AM',
    },
    {
      id: 'tms-n-3',
      title: 'Extra Doubt Session Today — Class 12 Commerce',
      body: 'If you missed the 22 Dec lecture, please watch the uploaded recording under Live, Video & Notes and join the 5:00 PM live session.',
      authorName: 'Ashish Rathi',
      authorRole: 'teacher',
      audience: 'batch-12-com',
      createdAt: '2026-12-26 09:00 AM',
    },
  ];

  const leaves: TmsLeaveRequest[] = [
    {
      id: 'tms-lv-1', studentId: 'tms-stu-18', parentName: 'Sunita Gupta',
      fromDate: '2026-12-22', toDate: '2026-12-22',
      reason: 'Doctor appointment in Civil Lines, Karnal.',
      status: 'approved', reviewedBy: 'Ashish Rathi', createdAt: '2026-12-21',
    },
    {
      id: 'tms-lv-2', studentId: 'tms-stu-004', parentName: students.find((s) => s.id === 'tms-stu-004')?.parentName || 'Parent',
      fromDate: TMS_TODAY, toDate: TMS_TODAY,
      reason: 'Attending cousin wedding out of station.',
      status: 'pending', createdAt: '2026-12-25',
    },
  ];

  const alerts: TmsAlertLog[] = [
    {
      id: 'tms-al-1', studentId: 'tms-stu-18', parentName: 'Sunita Gupta', parentPhone: '+91 98130 77821',
      type: 'fee',
      message: 'Namaste Sunita Gupta ji, gentle reminder that Aarav Gupta’s December tuition fee (₹3,500) is due by 30 Dec 2026. Regards, B.S. Academy, Sector 7, Karnal.',
      sentAt: '2026-12-24 10:15 AM', channel: 'WhatsApp (Demo)',
    },
    {
      id: 'tms-al-2', studentId: 'tms-stu-18', parentName: 'Sunita Gupta', parentPhone: '+91 98130 77821',
      type: 'result',
      message: 'Aarav Gupta scored 44/50 (88%) in Accountancy Unit Test 2. Great consistency! Regards, B.S. Academy.',
      sentAt: '2026-12-20 06:00 PM', channel: 'WhatsApp (Demo)',
    },
  ];

  const timetable: TmsTimetableSlot[] = [];
  const weeklyTemplates: { batchId: string; days: number[]; startTime: string; endTime: string; subject: string; teacher: string; room: string; topic: string }[] = [
    // Class 12 Commerce (Mon-Sat)
    { batchId: 'batch-12-com', days: [1, 2, 3, 4, 5, 6], startTime: '08:30 AM', endTime: '09:30 AM', subject: 'Accountancy', teacher: 'Ashish Rathi', room: 'Room 1', topic: 'Dissolution of Partnership Firm' },
    { batchId: 'batch-12-com', days: [1, 3, 5, 6], startTime: '09:40 AM', endTime: '10:40 AM', subject: 'Business Studies', teacher: 'Neha Malhotra', room: 'Room 1', topic: 'Planning & Organising' },
    { batchId: 'batch-12-com', days: [2, 4, 6], startTime: '10:50 AM', endTime: '11:45 AM', subject: 'Economics', teacher: 'Sandeep Hooda', room: 'Room 1', topic: 'National Income Numericals' },
    // Class 12 Science (Mon-Sat)
    { batchId: 'batch-12-sci', days: [1, 2, 3, 4, 5, 6], startTime: '08:30 AM', endTime: '09:45 AM', subject: 'Physics', teacher: 'Vishal', room: 'Room 2', topic: 'Electrostatics & Gauss Law' },
    { batchId: 'batch-12-sci', days: [1, 3, 4, 6], startTime: '10:00 AM', endTime: '11:15 AM', subject: 'Chemistry', teacher: 'Rajeev Khatri', room: 'Room 2', topic: 'Chemical Kinetics' },
    { batchId: 'batch-12-sci', days: [2, 5], startTime: '10:00 AM', endTime: '11:15 AM', subject: 'Mathematics', teacher: 'Gourav Sharma', room: 'Room 2', topic: 'Integration by Parts' },
    // Class 11 Commerce (Mon-Sat)
    { batchId: 'batch-11-com', days: [1, 2, 3, 4, 5, 6], startTime: '03:00 PM', endTime: '04:10 PM', subject: 'Accountancy', teacher: 'Neha Malhotra', room: 'Room 1', topic: 'Trial Balance & Suspense' },
    { batchId: 'batch-11-com', days: [1, 3, 5, 6], startTime: '04:20 PM', endTime: '05:30 PM', subject: 'Economics', teacher: 'Sandeep Hooda', room: 'Room 1', topic: 'Consumer Equilibrium' },
    // Class 11 Science (Mon-Sat)
    { batchId: 'batch-11-sci', days: [1, 2, 3, 4, 5, 6], startTime: '03:30 PM', endTime: '04:45 PM', subject: 'Mathematics', teacher: 'Gourav Sharma', room: 'Room 2', topic: 'Trigonometric Limits' },
    { batchId: 'batch-11-sci', days: [1, 3, 4, 6], startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Physics', teacher: 'Vishal', room: 'Room 2', topic: 'Laws of Motion' },
  ];

  let slotSeq = 1;
  weeklyTemplates.forEach((tpl) => {
    tpl.days.forEach((dow) => {
      timetable.push({
        id: `tms-tt-${slotSeq++}`,
        batchId: tpl.batchId,
        targetScope: 'batch',
        dayOfWeek: dow,
        startTime: tpl.startTime,
        endTime: tpl.endTime,
        subject: tpl.subject,
        teacher: tpl.teacher,
        room: tpl.room,
        topic: tpl.topic,
        kind: 'regular',
        createdBy: 'Admin',
      });
    });
  });

  // Seed 3 realistic Extra / Rescheduled sessions so Student & Parent immediately see the live UX
  timetable.push(
    {
      id: 'tms-ex-1',
      batchId: 'batch-12-com',
      targetScope: 'batch',
      date: '2026-12-26',
      startTime: '05:00 PM',
      endTime: '06:00 PM',
      subject: 'Accountancy (Doubt Lab)',
      teacher: 'Ashish Rathi',
      room: 'Room 1',
      topic: 'Pre-Board Numerical Revision',
      kind: 'extra',
      note: 'Extra session scheduled by Director for entire 12-COM batch.',
      createdBy: 'Director',
    },
    {
      id: 'tms-ex-2',
      batchId: 'batch-12-com',
      targetScope: 'batch',
      date: '2026-12-26',
      startTime: '10:00 AM',
      endTime: '11:00 AM',
      subject: 'Business Studies',
      teacher: 'Neha Malhotra',
      room: 'Room 3',
      topic: 'Planning & Organising (Case Studies)',
      kind: 'rescheduled',
      originalTime: '09:40 AM – 10:40 AM',
      note: 'Moved by 20 mins and shifted to Room 3.',
      createdBy: 'Director',
    },
    {
      id: 'tms-ex-3',
      batchId: 'batch-12-com',
      targetScope: 'individual',
      targetStudentIds: ['tms-stu-18'],
      date: '2026-12-28',
      startTime: '01:30 PM',
      endTime: '02:15 PM',
      subject: 'Economics (1-on-1 Mentoring)',
      teacher: 'Sandeep Hooda',
      room: 'Room 3',
      topic: 'National Income Practice Clinic',
      kind: 'extra',
      note: 'Individual extra class assigned by Admin.',
      createdBy: 'Director',
    }
  );

  return {
    version: 2,
    activeRole: 'admin',
    activeStudentId: 'tms-stu-18',
    batches,
    students,
    attendance,
    homework,
    submissions,
    results,
    media,
    notices,
    leaves,
    alerts,
    timetable,
  };
}
