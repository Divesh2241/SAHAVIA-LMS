import {
  Announcement,
  Assignment,
  AssignmentSubmission,
  AttendanceCorrectionRequest,
  AttendanceRecord,
  AttendanceSessionMeta,
  AuditLog,
  Batch,
  BiometricDevice,
  CalendarEvent,
  CampusState,
  Exam,
  ExamMark,
  FeeInvoice,
  FeePayment,
  FeeStructure,
  LeaveRequest,
  LiveClass,
  MessageThreadItem,
  NotificationItem,
  NotificationTemplate,
  Parent,
  PendingQrScan,
  RecordedClass,
  RecoveryProgress,
  Student,
  StudyMaterial,
  Subject,
  SyllabusChapter,
  Teacher,
  TimetableSlot,
} from '@/types/domain';
import { TODAY_ISO } from '@/lib/utils';

// Simple deterministic PRNG so seeded data is identical after every Reset
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_BOYS = [
  'Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Rohan', 'Kabir', 'Reyansh', 'Ishaan', 'Karan', 'Harsh',
  'Siddharth', 'Yash', 'Manav', 'Dev', 'Nikhil', 'Pranav', 'Dhruv', 'Lakshay', 'Raghav', 'Tanmay',
  'Kartik', 'Tushar', 'Varun', 'Aryan', 'Mayank', 'Piyush', 'Gautam', 'Ritvik', 'Harshit', 'Akshit',
];
const FIRST_GIRLS = [
  'Ananya', 'Diya', 'Priya', 'Sneha', 'Kavya', 'Riya', 'Ishita', 'Mehak', 'Nandini', 'Tanvi',
  'Aanya', 'Shruti', 'Sanya', 'Khushi', 'Muskan', 'Avni', 'Simran', 'Kritika', 'Bhavya', 'Vanshika',
  'Niharika', 'Palak', 'Aditi', 'Gargi', 'Paridhi', 'Manya', 'Rashi', 'Divya', 'Sanvi', 'Poonam',
];
const LAST_NAMES = [
  'Gupta', 'Sharma', 'Verma', 'Malik', 'Hooda', 'Aggarwal', 'Bansal', 'Khatri', 'Mittal', 'Rathi',
  'Goel', 'Dahiya', 'Saini', 'Kamboj', 'Chauhan', 'Jain', 'Kapoor', 'Arora', 'Ahuja', 'Garg',
  'Bhatia', 'Yadav', 'Sangwan', 'Grover', 'Singla',
];
const KARNAL_AREAS = [
  'Sector 7, Karnal',
  'Sector 13, Karnal',
  'Model Town, Karnal',
  'Sector 6, Karnal',
  'Sector 12, Karnal',
  'Sector 8, Karnal',
  'Sector 14, Karnal',
  'Urban Estate, Karnal',
  'Sector 9, Karnal',
  'Dyal Singh Colony, Karnal',
];
const OCCUPATIONS = [
  'Business Owner', 'Chartered Accountant', 'Government Officer', 'Physician', 'School Educator',
  'Advocate', 'Bank Manager', 'Agri-Enterprise Owner', 'Civil Engineer', 'Retail Pharmacist',
];
const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-'];

export const DEMO_ACCOUNTS = {
  admin: {
    id: 'admin-1',
    name: 'Dr. Vikramjit S. Rana',
    email: 'admin@bsacademy.edu.in',
    passwordLabel: 'Demo@123',
    subtitle: 'Director · B.S. Academy, Sector 7, Karnal',
  },
  teacher: {
    id: 't-1',
    name: 'Ashish Rathi',
    email: 'ashish.rathi@bsacademy.edu.in',
    passwordLabel: 'Demo@123',
    subtitle: 'Head of Commerce · Accountancy & Class 12-COM',
  },
  student: {
    id: 'stu-12com-18',
    name: 'Aarav Gupta',
    email: 'aarav.gupta@student.bsacademy.edu.in',
    passwordLabel: 'Demo@123',
    subtitle: 'Class 12 Commerce · Roll No 18',
  },
  parent: {
    id: 'par-gupta',
    name: 'Sunita Gupta',
    email: 'sunita.gupta@parent.bsacademy.edu.in',
    passwordLabel: 'Demo@123',
    subtitle: 'Parent · Aarav (12-COM) & Ananya (09-FND)',
  },
} as const;

export function createSeedState(): CampusState {
  const rand = mulberry32(20261226);

  const subjects: Subject[] = [
    // Class 12 Commerce
    { id: 'sub-12-acc', code: 'ACC-12', name: 'Accountancy', classLevel: 12, stream: 'Commerce', department: 'Commerce', weeklyLectures: 5 },
    { id: 'sub-12-bst', code: 'BST-12', name: 'Business Studies', classLevel: 12, stream: 'Commerce', department: 'Commerce', weeklyLectures: 4 },
    { id: 'sub-12-eco', code: 'ECO-12', name: 'Economics', classLevel: 12, stream: 'Commerce', department: 'Commerce', weeklyLectures: 4 },
    { id: 'sub-12-eng-c', code: 'ENG-12C', name: 'English Core', classLevel: 12, stream: 'Commerce', department: 'Languages', weeklyLectures: 3 },
    { id: 'sub-12-mat-c', code: 'AMAT-12', name: 'Applied Mathematics', classLevel: 12, stream: 'Commerce', department: 'Mathematics', weeklyLectures: 4 },
    // Class 12 Science
    { id: 'sub-12-phy', code: 'PHY-12', name: 'Physics', classLevel: 12, stream: 'Science', department: 'Science', weeklyLectures: 5 },
    { id: 'sub-12-che', code: 'CHE-12', name: 'Chemistry', classLevel: 12, stream: 'Science', department: 'Science', weeklyLectures: 5 },
    { id: 'sub-12-mat-s', code: 'MAT-12', name: 'Mathematics', classLevel: 12, stream: 'Science', department: 'Mathematics', weeklyLectures: 5 },
    { id: 'sub-12-cs', code: 'CSC-12', name: 'Computer Science', classLevel: 12, stream: 'Science', department: 'Computing', weeklyLectures: 3 },
    // Class 11 Commerce
    { id: 'sub-11-acc', code: 'ACC-11', name: 'Accountancy', classLevel: 11, stream: 'Commerce', department: 'Commerce', weeklyLectures: 5 },
    { id: 'sub-11-bst', code: 'BST-11', name: 'Business Studies', classLevel: 11, stream: 'Commerce', department: 'Commerce', weeklyLectures: 4 },
    { id: 'sub-11-eco', code: 'ECO-11', name: 'Economics', classLevel: 11, stream: 'Commerce', department: 'Commerce', weeklyLectures: 4 },
    { id: 'sub-11-eng-c', code: 'ENG-11C', name: 'English Core', classLevel: 11, stream: 'Commerce', department: 'Languages', weeklyLectures: 3 },
    // Class 11 Science
    { id: 'sub-11-phy', code: 'PHY-11', name: 'Physics', classLevel: 11, stream: 'Science', department: 'Science', weeklyLectures: 5 },
    { id: 'sub-11-che', code: 'CHE-11', name: 'Chemistry', classLevel: 11, stream: 'Science', department: 'Science', weeklyLectures: 5 },
    { id: 'sub-11-mat', code: 'MAT-11', name: 'Mathematics', classLevel: 11, stream: 'Science', department: 'Mathematics', weeklyLectures: 5 },
    { id: 'sub-11-bio', code: 'BIO-11', name: 'Biology', classLevel: 11, stream: 'Science', department: 'Science', weeklyLectures: 4 },
    // Class 10 Foundation
    { id: 'sub-10-mat', code: 'MAT-10', name: 'Mathematics', classLevel: 10, stream: 'Foundation', department: 'Mathematics', weeklyLectures: 5 },
    { id: 'sub-10-sci', code: 'SCI-10', name: 'Science', classLevel: 10, stream: 'Foundation', department: 'Science', weeklyLectures: 5 },
    { id: 'sub-10-eng', code: 'ENG-10', name: 'English', classLevel: 10, stream: 'Foundation', department: 'Languages', weeklyLectures: 4 },
    { id: 'sub-10-sst', code: 'SST-10', name: 'Social Science', classLevel: 10, stream: 'Foundation', department: 'Humanities', weeklyLectures: 4 },
    // Class 9 Foundation
    { id: 'sub-9-mat', code: 'MAT-09', name: 'Mathematics', classLevel: 9, stream: 'Foundation', department: 'Mathematics', weeklyLectures: 5 },
    { id: 'sub-9-sci', code: 'SCI-09', name: 'Science', classLevel: 9, stream: 'Foundation', department: 'Science', weeklyLectures: 5 },
    { id: 'sub-9-eng', code: 'ENG-09', name: 'English', classLevel: 9, stream: 'Foundation', department: 'Languages', weeklyLectures: 3 },
    { id: 'sub-9-hin', code: 'HIN-09', name: 'Hindi', classLevel: 9, stream: 'Foundation', department: 'Languages', weeklyLectures: 3 },
  ];

  const batches: Batch[] = [
    {
      id: 'batch-12-com',
      name: 'Class 12 Commerce',
      code: '12-COM',
      classLevel: 12,
      stream: 'Commerce',
      room: 'Room 301',
      scheduleSummary: 'Mon–Sat · 08:30 AM – 01:00 PM',
      capacity: 25,
      classTeacherId: 't-1',
      subjectIds: ['sub-12-acc', 'sub-12-bst', 'sub-12-eco', 'sub-12-eng-c', 'sub-12-mat-c'],
      academicYear: '2026-27',
    },
    {
      id: 'batch-12-sci',
      name: 'Class 12 Science',
      code: '12-SCI',
      classLevel: 12,
      stream: 'Science',
      room: 'Room 204',
      scheduleSummary: 'Mon–Sat · 08:30 AM – 01:30 PM',
      capacity: 25,
      classTeacherId: 't-2',
      subjectIds: ['sub-12-phy', 'sub-12-che', 'sub-12-mat-s', 'sub-12-cs'],
      academicYear: '2026-27',
    },
    {
      id: 'batch-11-com',
      name: 'Class 11 Commerce',
      code: '11-COM',
      classLevel: 11,
      stream: 'Commerce',
      room: 'Room 302',
      scheduleSummary: 'Mon–Sat · 09:00 AM – 01:15 PM',
      capacity: 25,
      classTeacherId: 't-7',
      subjectIds: ['sub-11-acc', 'sub-11-bst', 'sub-11-eco', 'sub-11-eng-c'],
      academicYear: '2026-27',
    },
    {
      id: 'batch-11-sci',
      name: 'Class 11 Science',
      code: '11-SCI',
      classLevel: 11,
      stream: 'Science',
      room: 'Room 102',
      scheduleSummary: 'Mon–Sat · 09:00 AM – 01:30 PM',
      capacity: 25,
      classTeacherId: 't-4',
      subjectIds: ['sub-11-phy', 'sub-11-che', 'sub-11-mat', 'sub-11-bio'],
      academicYear: '2026-27',
    },
    {
      id: 'batch-10-fnd',
      name: 'Class 10 Board Excellence',
      code: '10-FND',
      classLevel: 10,
      stream: 'Foundation',
      room: 'Room 101',
      scheduleSummary: 'Mon–Sat · 02:30 PM – 06:00 PM',
      capacity: 25,
      classTeacherId: 't-3',
      subjectIds: ['sub-10-mat', 'sub-10-sci', 'sub-10-eng', 'sub-10-sst'],
      academicYear: '2026-27',
    },
    {
      id: 'batch-9-fnd',
      name: 'Class 9 Foundation',
      code: '09-FND',
      classLevel: 9,
      stream: 'Foundation',
      room: 'Room 103',
      scheduleSummary: 'Mon–Sat · 03:00 PM – 06:15 PM',
      capacity: 25,
      classTeacherId: 't-5',
      subjectIds: ['sub-9-mat', 'sub-9-sci', 'sub-9-eng', 'sub-9-hin'],
      academicYear: '2026-27',
    },
  ];

  const teachers: Teacher[] = [
    {
      id: 't-1', employeeCode: 'BSA-F01', fullName: 'Ashish Rathi', email: 'ashish.rathi@bsacademy.edu.in',
      phone: '+91 98120 44101', department: 'Commerce', qualification: 'M.Com, CA Inter', experienceYears: 11,
      subjectIds: ['sub-12-acc', 'sub-11-acc'], batchIds: ['batch-12-com', 'batch-11-com'],
      monthlyWorkloadHours: 88, performanceRating: 4.9, isActive: true, joinedOn: '2018-04-02',
    },
    {
      id: 't-2', employeeCode: 'BSA-F02', fullName: 'Vishal', email: 'vishal@bsacademy.edu.in',
      phone: '+91 98120 44102', department: 'Science', qualification: 'M.Sc Physics (IIT Roorkee)', experienceYears: 9,
      subjectIds: ['sub-12-phy', 'sub-11-phy'], batchIds: ['batch-12-sci', 'batch-11-sci'],
      monthlyWorkloadHours: 84, performanceRating: 4.8, isActive: true, joinedOn: '2019-03-15',
    },
    {
      id: 't-3', employeeCode: 'BSA-F03', fullName: 'Vidhi', email: 'vidhi@bsacademy.edu.in',
      phone: '+91 98120 44103', department: 'Languages', qualification: 'M.A. English, B.Ed', experienceYears: 7,
      subjectIds: ['sub-12-eng-c', 'sub-11-eng-c', 'sub-10-eng', 'sub-9-eng'],
      batchIds: ['batch-12-com', 'batch-11-com', 'batch-10-fnd', 'batch-9-fnd'],
      monthlyWorkloadHours: 78, performanceRating: 4.8, isActive: true, joinedOn: '2020-07-01',
    },
    {
      id: 't-4', employeeCode: 'BSA-F04', fullName: 'Gourav Sharma', email: 'gourav.sharma@bsacademy.edu.in',
      phone: '+91 98120 44104', department: 'Mathematics', qualification: 'M.Sc Mathematics (KU)', experienceYears: 10,
      subjectIds: ['sub-12-mat-s', 'sub-11-mat', 'sub-10-mat'], batchIds: ['batch-12-sci', 'batch-11-sci', 'batch-10-fnd'],
      monthlyWorkloadHours: 86, performanceRating: 4.9, isActive: true, joinedOn: '2018-06-12',
    },
    {
      id: 't-5', employeeCode: 'BSA-F05', fullName: 'Priya Bansal', email: 'priya.bansal@bsacademy.edu.in',
      phone: '+91 98120 44105', department: 'Science', qualification: 'M.Sc Biotechnology, B.Ed', experienceYears: 6,
      subjectIds: ['sub-11-bio', 'sub-10-sci', 'sub-9-sci'], batchIds: ['batch-11-sci', 'batch-10-fnd', 'batch-9-fnd'],
      monthlyWorkloadHours: 76, performanceRating: 4.7, isActive: true, joinedOn: '2021-04-05',
    },
    {
      id: 't-6', employeeCode: 'BSA-F06', fullName: 'Rajeev Khatri', email: 'rajeev.khatri@bsacademy.edu.in',
      phone: '+91 98120 44106', department: 'Science', qualification: 'M.Sc Organic Chemistry', experienceYears: 12,
      subjectIds: ['sub-12-che', 'sub-11-che'], batchIds: ['batch-12-sci', 'batch-11-sci'],
      monthlyWorkloadHours: 82, performanceRating: 4.7, isActive: true, joinedOn: '2017-04-10',
    },
    {
      id: 't-7', employeeCode: 'BSA-F07', fullName: 'Neha Malhotra', email: 'neha.malhotra@bsacademy.edu.in',
      phone: '+91 98120 44107', department: 'Commerce', qualification: 'MBA Finance, NET', experienceYears: 8,
      subjectIds: ['sub-12-bst', 'sub-11-bst'], batchIds: ['batch-12-com', 'batch-11-com'],
      monthlyWorkloadHours: 74, performanceRating: 4.8, isActive: true, joinedOn: '2020-02-18',
    },
    {
      id: 't-8', employeeCode: 'BSA-F08', fullName: 'Sandeep Hooda', email: 'sandeep.hooda@bsacademy.edu.in',
      phone: '+91 98120 44108', department: 'Commerce', qualification: 'M.A. Economics (DU)', experienceYears: 9,
      subjectIds: ['sub-12-eco', 'sub-11-eco'], batchIds: ['batch-12-com', 'batch-11-com'],
      monthlyWorkloadHours: 72, performanceRating: 4.6, isActive: true, joinedOn: '2019-08-01',
    },
    {
      id: 't-9', employeeCode: 'BSA-F09', fullName: 'Kavita Verma', email: 'kavita.verma@bsacademy.edu.in',
      phone: '+91 98120 44109', department: 'Humanities', qualification: 'M.A. History, B.Ed', experienceYears: 8,
      subjectIds: ['sub-10-sst'], batchIds: ['batch-10-fnd'],
      monthlyWorkloadHours: 54, performanceRating: 4.6, isActive: true, joinedOn: '2020-05-11',
    },
    {
      id: 't-10', employeeCode: 'BSA-F10', fullName: 'Rohit Dahiya', email: 'rohit.dahiya@bsacademy.edu.in',
      phone: '+91 98120 44110', department: 'Computing', qualification: 'M.Tech CSE', experienceYears: 5,
      subjectIds: ['sub-12-cs'], batchIds: ['batch-12-sci'],
      monthlyWorkloadHours: 48, performanceRating: 4.7, isActive: true, joinedOn: '2022-03-01',
    },
    {
      id: 't-11', employeeCode: 'BSA-F11', fullName: 'Meenakshi Saini', email: 'meenakshi.saini@bsacademy.edu.in',
      phone: '+91 98120 44111', department: 'Languages', qualification: 'M.A. Hindi, B.Ed', experienceYears: 10,
      subjectIds: ['sub-9-hin'], batchIds: ['batch-9-fnd'],
      monthlyWorkloadHours: 46, performanceRating: 4.5, isActive: true, joinedOn: '2019-04-01',
    },
    {
      id: 't-12', employeeCode: 'BSA-F12', fullName: 'Ankur Garg', email: 'ankur.garg@bsacademy.edu.in',
      phone: '+91 98120 44112', department: 'Mathematics', qualification: 'M.Sc Applied Maths', experienceYears: 6,
      subjectIds: ['sub-12-mat-c', 'sub-9-mat'], batchIds: ['batch-12-com', 'batch-9-fnd'],
      monthlyWorkloadHours: 68, performanceRating: 4.7, isActive: true, joinedOn: '2021-07-15',
    },
  ];

  // Generate 120 students (20 per batch) + linked parents
  const students: Student[] = [];
  const parents: Parent[] = [];
  let admCounter = 1001;

  // Dedicated featured multi-child parent: Sunita Gupta
  const sunitaParent: Parent = {
    id: 'par-gupta',
    fullName: 'Sunita Gupta',
    email: 'sunita.gupta@parent.bsacademy.edu.in',
    phone: '+91 98130 77821',
    occupation: 'Business Owner',
    address: 'H.No 412, Sector 7, Karnal',
    preferredChannel: 'whatsapp',
    childIds: ['stu-12com-18', 'stu-9fnd-05'],
    dndEnabled: false,
  };
  parents.push(sunitaParent);

  const usedFullNames = new Set<string>(['Aarav Gupta', 'Ananya Gupta']);

  batches.forEach((batch) => {
    for (let roll = 1; roll <= 20; roll++) {
      const isAarav = batch.id === 'batch-12-com' && roll === 18;
      const isAnanya = batch.id === 'batch-9-fnd' && roll === 5;
      const code = batch.code.toLowerCase().replace('-', '');
      const studentId = isAarav
        ? 'stu-12com-18'
        : isAnanya
          ? 'stu-9fnd-05'
          : `stu-${code}-${String(roll).padStart(2, '0')}`;

      let fullName: string;
      let gender: 'M' | 'F';
      if (isAarav) {
        fullName = 'Aarav Gupta';
        gender = 'M';
      } else if (isAnanya) {
        fullName = 'Ananya Gupta';
        gender = 'F';
      } else {
        gender = rand() > 0.48 ? 'M' : 'F';
        const pool = gender === 'M' ? FIRST_BOYS : FIRST_GIRLS;
        let attempt = '';
        for (let k = 0; k < 20; k++) {
          const fn = pool[Math.floor(rand() * pool.length)];
          const ln = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
          attempt = `${fn} ${ln}`;
          if (!usedFullNames.has(attempt)) {
            usedFullNames.add(attempt);
            break;
          }
        }
        fullName = attempt;
      }

      const lastName = fullName.split(' ')[1] || 'Sharma';
      const parentId = isAarav || isAnanya ? 'par-gupta' : `par-${code}-${String(roll).padStart(2, '0')}`;

      if (!isAarav && !isAnanya) {
        const parentFirstPool = rand() > 0.5 ? ['Rajesh', 'Suresh', 'Mahesh', 'Pankaj', 'Amit', 'Deepak', 'Vikas', 'Sunil', 'Ramesh', 'Dinesh'] : ['Neeru', 'Kavita', 'Seema', 'Ritu', 'Pooja', 'Meera', 'Rekha', 'Geeta', 'Anita', 'Suman'];
        const pName = `${parentFirstPool[Math.floor(rand() * parentFirstPool.length)]} ${lastName}`;
        const pAddr = KARNAL_AREAS[Math.floor(rand() * KARNAL_AREAS.length)];
        parents.push({
          id: parentId,
          fullName: pName,
          email: `${pName.toLowerCase().replace(/\s+/g, '.')}.${admCounter}@parent.local`,
          phone: `+91 981${Math.floor(10 + rand() * 89)} ${Math.floor(10000 + rand() * 89999)}`,
          occupation: OCCUPATIONS[Math.floor(rand() * OCCUPATIONS.length)],
          address: `H.No ${100 + Math.floor(rand() * 780)}, ${pAddr}`,
          preferredChannel: rand() > 0.25 ? 'whatsapp' : rand() > 0.5 ? 'sms' : 'email',
          childIds: [studentId],
          dndEnabled: false,
        });
      }

      const dobYear = 2026 - (batch.classLevel + 5);
      const dobMonth = String(1 + Math.floor(rand() * 12)).padStart(2, '0');
      const dobDay = String(1 + Math.floor(rand() * 27)).padStart(2, '0');
      const scholarship = isAarav ? 10 : rand() > 0.85 ? 15 : rand() > 0.72 ? 10 : 0;

      const safeEmail = fullName.toLowerCase().replace(/\s+/g, '.');
      students.push({
        id: studentId,
        admissionNo: isAarav ? 'BSA-2026-1018' : isAnanya ? 'BSA-2026-1105' : `BSA-2026-${admCounter}`,
        rollNo: roll,
        fullName,
        email: isAarav ? 'aarav.gupta@student.bsacademy.edu.in' : `${safeEmail}.${admCounter}@student.bsacademy.edu.in`,
        phone: `+91 989${Math.floor(10 + rand() * 89)} ${Math.floor(10000 + rand() * 89999)}`,
        gender,
        dob: `${dobYear}-${dobMonth}-${dobDay}`,
        classLevel: batch.classLevel,
        batchId: batch.id,
        parentId,
        subjectIds: [...batch.subjectIds],
        bloodGroup: BLOOD_GROUPS[Math.floor(rand() * BLOOD_GROUPS.length)],
        address: isAarav || isAnanya ? 'H.No 412, Sector 7, Karnal' : `H.No ${100 + Math.floor(rand() * 780)}, ${KARNAL_AREAS[Math.floor(rand() * KARNAL_AREAS.length)]}`,
        joinedOn: isAarav ? '2025-04-04' : '2026-04-01',
        isActive: true,
        scholarshipPercent: scholarship,
        documents: [
          { id: `doc-${studentId}-1`, title: 'Aadhaar Student ID Copy', docType: 'ID Proof', uploadedAt: '2026-04-02', verified: true },
          { id: `doc-${studentId}-2`, title: 'Previous Class Marksheet', docType: 'Marksheet', uploadedAt: '2026-04-02', verified: true },
          { id: `doc-${studentId}-3`, title: 'Passport Photograph', docType: 'Photo', uploadedAt: '2026-04-02', verified: true },
        ],
      });
      admCounter++;
    }
  });

  // Timetable across Mon–Sat for all 6 batches (including Saturday 2026-12-26 so today is packed!)
  const timetable: TimetableSlot[] = [];
  const mkSlot = (
    id: string,
    batchId: string,
    subjectId: string,
    teacherId: string,
    dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6,
    startTime: string,
    endTime: string,
    room: string,
    topicHint: string,
    isLiveEnabled = false,
    meetingProvider?: 'Google Meet' | 'Zoom'
  ) => {
    timetable.push({ id, batchId, subjectId, teacherId, dayOfWeek, startTime, endTime, room, topicHint, isLiveEnabled, meetingProvider });
  };

  for (let d = 1 as 1 | 2 | 3 | 4 | 5 | 6; d <= 6; d = (d + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
    // Batch 12 Commerce (matches pitch deck!)
    mkSlot(`tt-12c-${d}-1`, 'batch-12-com', 'sub-12-acc', 't-1', d, '08:30', '09:45', 'Room 301', 'Partnership Accounts — Goodwill & Revaluation', d === 6, 'Google Meet');
    mkSlot(`tt-12c-${d}-2`, 'batch-12-com', 'sub-12-bst', 't-7', d, '10:00', '11:15', 'Room 301', 'Chapter 4: Planning and Organising', true, 'Google Meet');
    mkSlot(`tt-12c-${d}-3`, 'batch-12-com', 'sub-12-eng-c', 't-3', d, '11:30', '12:30', 'Room 302', 'Literature Review & Flamingo Prose');
    if (d % 2 === 1) {
      mkSlot(`tt-12c-${d}-4`, 'batch-12-com', 'sub-12-eco', 't-8', d, '12:35', '13:30', 'Room 301', 'Macroeconomics: National Income & Multiplier');
    } else {
      mkSlot(`tt-12c-${d}-4`, 'batch-12-com', 'sub-12-mat-c', 't-12', d, '12:35', '13:30', 'Room 301', 'Financial Mathematics — EMI & Sinking Fund');
    }

    // Batch 12 Science
    mkSlot(`tt-12s-${d}-1`, 'batch-12-sci', 'sub-12-phy', 't-2', d, '08:30', '09:45', 'Room 204', 'Electrostatics & Gauss Law Numericals', d === 6, 'Zoom');
    mkSlot(`tt-12s-${d}-2`, 'batch-12-sci', 'sub-12-che', 't-6', d, '10:00', '11:15', 'Room 204', 'Chemical Kinetics & Rate Equations');
    mkSlot(`tt-12s-${d}-3`, 'batch-12-sci', 'sub-12-mat-s', 't-4', d, '11:30', '12:45', 'Room 204', 'Calculus: Definite Integration & Properties');
    if (d === 2 || d === 4 || d === 6) {
      mkSlot(`tt-12s-${d}-4`, 'batch-12-sci', 'sub-12-cs', 't-10', d, '13:00', '13:50', 'Lab 1', 'Python SQL Connectivity & File Handling');
    }

    // Batch 11 Commerce
    mkSlot(`tt-11c-${d}-1`, 'batch-11-com', 'sub-11-acc', 't-1', d, '10:15', '11:15', 'Room 302', 'Journal, Ledger & Trial Balance Practice');
    mkSlot(`tt-11c-${d}-2`, 'batch-11-com', 'sub-11-bst', 't-7', d, '11:30', '12:30', 'Room 302', 'Forms of Business Organisations');
    mkSlot(`tt-11c-${d}-3`, 'batch-11-com', 'sub-11-eco', 't-8', d, '09:00', '10:00', 'Room 302', 'Microeconomics: Consumer Equilibrium');

    // Batch 11 Science
    mkSlot(`tt-11s-${d}-1`, 'batch-11-sci', 'sub-11-phy', 't-2', d, '10:15', '11:15', 'Room 102', 'Laws of Motion & Friction Problems', true, 'Google Meet');
    mkSlot(`tt-11s-${d}-2`, 'batch-11-sci', 'sub-11-mat', 't-4', d, '09:00', '10:00', 'Room 102', 'Trigonometric Identities & Limits');
    mkSlot(`tt-11s-${d}-3`, 'batch-11-sci', 'sub-11-che', 't-6', d, '11:30', '12:30', 'Room 102', 'Thermodynamics & Enthalpy Changes');
    if (d === 1 || d === 3 || d === 5) {
      mkSlot(`tt-11s-${d}-4`, 'batch-11-sci', 'sub-11-bio', 't-5', d, '12:40', '13:30', 'Room 102', 'Cell Cycle & Mitosis Diagrams');
    }

    // Batch 10 Board Excellence
    mkSlot(`tt-10f-${d}-1`, 'batch-10-fnd', 'sub-10-mat', 't-4', d, '14:30', '15:30', 'Room 101', 'Quadratic Equations & Board Case Studies');
    mkSlot(`tt-10f-${d}-2`, 'batch-10-fnd', 'sub-10-sci', 't-5', d, '15:40', '16:40', 'Room 101', 'Light — Reflection, Refraction & Lenses');
    mkSlot(`tt-10f-${d}-3`, 'batch-10-fnd', 'sub-10-eng', 't-3', d, '16:50', '17:40', 'Room 101', 'Grammar & Analytical Paragraph Writing');
    if (d % 2 === 0) {
      mkSlot(`tt-10f-${d}-4`, 'batch-10-fnd', 'sub-10-sst', 't-9', d, '17:45', '18:30', 'Room 101', 'Nationalism in India — Timeline Map');
    }

    // Batch 9 Foundation
    mkSlot(`tt-9f-${d}-1`, 'batch-9-fnd', 'sub-9-mat', 't-12', d, '15:00', '16:00', 'Room 103', 'Triangles — Congruence Proofs');
    mkSlot(`tt-9f-${d}-2`, 'batch-9-fnd', 'sub-9-sci', 't-5', d, '14:00', '14:55', 'Room 103', 'Force & Laws of Motion');
    mkSlot(`tt-9f-${d}-3`, 'batch-9-fnd', 'sub-9-eng', 't-3', d, '16:05', '16:55', 'Room 103', 'Beehive Comprehension & Grammar');
    if (d % 2 === 1) {
      mkSlot(`tt-9f-${d}-4`, 'batch-9-fnd', 'sub-9-hin', 't-11', d, '17:00', '17:45', 'Room 103', 'Kshitij Kavya Khand & Vyakaran');
    }
  }

  // Generate 12 historical teaching dates ending at 2026-12-24 (skipping Sundays) + Today 2026-12-26 (partially marked)
  const pastDates = [
    '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-14', '2026-12-15', '2026-12-16',
    '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22', '2026-12-23',
    '2026-12-24',
  ];

  // Deliberately designate a few low-attendance students for AI risk alerts (<75% and <65%)
  const atRiskIds = new Set<string>([
    'stu-12com-04', 'stu-12com-11', 'stu-12sci-07', 'stu-12sci-15',
    'stu-11com-09', 'stu-11sci-12', 'stu-10fnd-03', 'stu-9fnd-14',
  ]);
  const criticalIds = new Set<string>(['stu-12com-11', 'stu-12sci-07', 'stu-10fnd-03']);

  const attendanceSessions: AttendanceSessionMeta[] = [];
  const attendanceRecords: AttendanceRecord[] = [];

  // Primary subject per batch for daily records
  const batchPrimarySub: Record<string, { subjectId: string; teacherId: string; startTime: string; endTime: string; room: string }> = {
    'batch-12-com': { subjectId: 'sub-12-acc', teacherId: 't-1', startTime: '08:30', endTime: '09:45', room: 'Room 301' },
    'batch-12-sci': { subjectId: 'sub-12-phy', teacherId: 't-2', startTime: '08:30', endTime: '09:45', room: 'Room 204' },
    'batch-11-com': { subjectId: 'sub-11-bst', teacherId: 't-7', startTime: '11:30', endTime: '12:30', room: 'Room 302' },
    'batch-11-sci': { subjectId: 'sub-11-mat', teacherId: 't-4', startTime: '09:00', endTime: '10:00', room: 'Room 102' },
    'batch-10-fnd': { subjectId: 'sub-10-mat', teacherId: 't-4', startTime: '14:30', endTime: '15:30', room: 'Room 101' },
    'batch-9-fnd': { subjectId: 'sub-9-sci', teacherId: 't-5', startTime: '14:00', endTime: '14:55', room: 'Room 103' },
  };

  batches.forEach((batch) => {
    const info = batchPrimarySub[batch.id];
    const batchStudents = students.filter((s) => s.batchId === batch.id);

    pastDates.forEach((date, idx) => {
      const sessId = `sess-${batch.code.toLowerCase()}-${date}`;
      attendanceSessions.push({
        id: sessId,
        batchId: batch.id,
        subjectId: info.subjectId,
        teacherId: info.teacherId,
        date,
        startTime: info.startTime,
        endTime: info.endTime,
        room: info.room,
        isLocked: true,
        lockedAt: `${date}T10:30:00+05:30`,
      });

      batchStudents.forEach((stu) => {
        let status: AttendanceRecord['status'] = 'present';
        if (stu.id === 'stu-12com-18') {
          // Aarav Gupta: exact 1 missed session on 2026-12-22 (linked to Catch-Up recording!) -> 12/13 = 92%
          status = date === '2026-12-22' ? 'absent' : 'present';
        } else if (criticalIds.has(stu.id)) {
          status = idx % 2 === 0 ? 'absent' : idx === 5 ? 'late' : 'present';
        } else if (atRiskIds.has(stu.id)) {
          status = idx % 3 === 0 ? 'absent' : idx === 7 ? 'leave' : 'present';
        } else {
          const r = rand();
          if (r < 0.05) status = 'absent';
          else if (r < 0.08) status = 'late';
          else if (r < 0.095) status = 'leave';
        }

        const method: AttendanceRecord['method'] = rand() > 0.72 ? 'qr' : 'manual';
        attendanceRecords.push({
          id: `att-${sessId}-${stu.id}`,
          sessionId: sessId,
          studentId: stu.id,
          batchId: batch.id,
          subjectId: info.subjectId,
          teacherId: info.teacherId,
          date,
          status,
          method,
          markedAt: `${date}T${info.startTime}:00+05:30`,
          markedBy: info.teacherId,
          verified: true,
        });
      });
    });
  });

  // Today (2026-12-26) session for Class 12 Commerce is OPEN (unlocked) for live Teacher demo!
  // Pre-seed today's records for other 5 batches so Admin dashboard KPIs look rich right away.
  const today12ComSessId = `sess-12-com-${TODAY_ISO}`;
  attendanceSessions.push({
    id: today12ComSessId,
    batchId: 'batch-12-com',
    subjectId: 'sub-12-acc',
    teacherId: 't-1',
    date: TODAY_ISO,
    startTime: '08:30',
    endTime: '09:45',
    room: 'Room 301',
    isLocked: false,
    qrToken: 'BSA-12COM-ACC-2612-K9X4',
    qrExpiresAt: new Date(Date.now() + 15 * 60000).toISOString(),
  });

  // Seed partial today attendance for 12-COM so Aarav is Present by default (matches Parent view), others ready to tweak/submit
  students
    .filter((s) => s.batchId === 'batch-12-com')
    .forEach((stu) => {
      const st: AttendanceRecord['status'] =
        stu.id === 'stu-12com-11' ? 'absent' : stu.id === 'stu-12com-04' ? 'late' : 'present';
      attendanceRecords.push({
        id: `att-${today12ComSessId}-${stu.id}`,
        sessionId: today12ComSessId,
        studentId: stu.id,
        batchId: 'batch-12-com',
        subjectId: 'sub-12-acc',
        teacherId: 't-1',
        date: TODAY_ISO,
        status: st,
        method: 'manual',
        markedAt: `${TODAY_ISO}T08:34:00+05:30`,
        markedBy: 't-1',
        verified: true,
      });
    });

  // Seed today's attendance for remaining 5 batches
  batches
    .filter((b) => b.id !== 'batch-12-com')
    .forEach((batch) => {
      const info = batchPrimarySub[batch.id];
      const sessId = `sess-${batch.code.toLowerCase()}-${TODAY_ISO}`;
      attendanceSessions.push({
        id: sessId,
        batchId: batch.id,
        subjectId: info.subjectId,
        teacherId: info.teacherId,
        date: TODAY_ISO,
        startTime: info.startTime,
        endTime: info.endTime,
        room: info.room,
        isLocked: batch.id === 'batch-12-sci' || batch.id === 'batch-11-sci',
      });
      students
        .filter((s) => s.batchId === batch.id)
        .forEach((stu) => {
          const r = rand();
          const st: AttendanceRecord['status'] = criticalIds.has(stu.id)
            ? 'absent'
            : r < 0.06
              ? 'absent'
              : r < 0.1
                ? 'late'
                : 'present';
          attendanceRecords.push({
            id: `att-${sessId}-${stu.id}`,
            sessionId: sessId,
            studentId: stu.id,
            batchId: batch.id,
            subjectId: info.subjectId,
            teacherId: info.teacherId,
            date: TODAY_ISO,
            status: st,
            method: r > 0.65 ? 'qr' : 'manual',
            markedAt: `${TODAY_ISO}T${info.startTime}:00+05:30`,
            markedBy: info.teacherId,
            verified: true,
          });
        });
    });

  // Pending QR verification queue for Ashish Rathi's live Class 12 Commerce session
  const pendingQrScans: PendingQrScan[] = [
    {
      id: 'qr-p1',
      sessionId: today12ComSessId,
      studentId: 'stu-12com-04',
      studentName: students.find((s) => s.id === 'stu-12com-04')?.fullName || 'Roll 4 Student',
      rollNo: 4,
      scannedAt: new Date(Date.now() - 2 * 60000).toISOString(),
      token: 'BSA-12COM-ACC-2612-K9X4',
      deviceLabel: 'Android · Chrome Mobile',
    },
    {
      id: 'qr-p2',
      sessionId: today12ComSessId,
      studentId: 'stu-12com-11',
      studentName: students.find((s) => s.id === 'stu-12com-11')?.fullName || 'Roll 11 Student',
      rollNo: 11,
      scannedAt: new Date(Date.now() - 4 * 60000).toISOString(),
      token: 'BSA-12COM-ACC-2612-K9X4',
      deviceLabel: 'iPhone · Safari',
    },
    {
      id: 'qr-p3',
      sessionId: today12ComSessId,
      studentId: 'stu-12com-18',
      studentName: 'Aarav Gupta',
      rollNo: 18,
      scannedAt: new Date(Date.now() - 1 * 60000).toISOString(),
      token: 'BSA-12COM-ACC-2612-K9X4',
      deviceLabel: 'iPhone 15 · Campus App',
    },
  ];

  // Pending attendance correction requests
  const attendanceCorrections: AttendanceCorrectionRequest[] = [
    {
      id: 'corr-1',
      recordId: `att-sess-12-com-2026-12-23-stu-12com-04`,
      studentId: 'stu-12com-04',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      date: '2026-12-23',
      previousStatus: 'absent',
      requestedStatus: 'late',
      reason: 'Student arrived at 08:48 AM due to traffic jam on NH-44; attended remaining 55 mins.',
      requestedBy: 'Ashish Rathi',
      status: 'pending',
      createdAt: '2026-12-24T11:20:00+05:30',
    },
    {
      id: 'corr-2',
      recordId: `att-sess-12-sci-2026-12-24-stu-12sci-07`,
      studentId: 'stu-12sci-07',
      batchId: 'batch-12-sci',
      subjectId: 'sub-12-phy',
      date: '2026-12-24',
      previousStatus: 'absent',
      requestedStatus: 'leave',
      reason: 'Medical leave slip submitted by parent at Sector 7 front desk.',
      requestedBy: 'Vishal',
      status: 'pending',
      createdAt: '2026-12-24T15:10:00+05:30',
    },
  ];

  const biometricDevices: BiometricDevice[] = [
    {
      id: 'bio-1',
      name: 'Main Reception Gate — Terminal A',
      location: 'Ground Floor, Sector 7 Campus',
      protocol: 'ZKTeco TCP/IP',
      status: 'demo-standby',
      lastHeartbeat: '2026-12-26T08:15:00+05:30',
      mappedRooms: ['Room 101', 'Room 102', 'Room 103'],
    },
    {
      id: 'bio-2',
      name: 'Science Wing Smart Reader',
      location: 'Second Floor Corridor',
      protocol: 'RFID NFC-13.56MHz',
      status: 'demo-standby',
      lastHeartbeat: '2026-12-26T08:14:00+05:30',
      mappedRooms: ['Room 204', 'Lab 1'],
    },
    {
      id: 'bio-3',
      name: 'Commerce Block Biometric Pod',
      location: 'Third Floor Lobby',
      protocol: 'Hikvision HTTP Webhook',
      status: 'offline',
      lastHeartbeat: '2026-12-25T19:40:00+05:30',
      mappedRooms: ['Room 301', 'Room 302'],
    },
  ];

  // Assignments
  const assignments: Assignment[] = [
    {
      id: 'asg-1',
      title: 'Accountancy Practical Worksheet 3',
      instructions: 'Solve Questions 14 to 22 from Partnership Dissolution (Revaluation & Realisation Accounts). Show complete working notes and journal narrations neatly.',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: TODAY_ISO,
      maxMarks: 25,
      attachmentName: 'Dissolution_Worksheet_3.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-21T10:00:00+05:30',
    },
    {
      id: 'asg-2',
      title: 'Economics Case Study Analysis',
      instructions: 'Analyse the FY26 RBI Repo Rate policy brief and draft a 400-word note explaining credit multiplier impact on rural Haryana MSMEs.',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-eco',
      teacherId: 't-8',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-22',
      maxMarks: 20,
      attachmentName: 'RBI_Case_Brief_2026.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-16T09:30:00+05:30',
    },
    {
      id: 'asg-3',
      title: 'Business Studies — Planning Flowcharts',
      instructions: 'Prepare a comparative diagram between Single-Use Plans and Standing Plans with two real Indian enterprise examples each.',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-bst',
      teacherId: 't-7',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-29',
      maxMarks: 15,
      attachmentName: 'Ch4_Planning_Rubric.docx',
      attachmentType: 'DOCX',
      createdAt: '2026-12-23T11:15:00+05:30',
    },
    {
      id: 'asg-4',
      title: 'Electrostatics Board Numericals Set B',
      instructions: 'Attempt all 12 Gauss Law and electric dipole problems. Box final answers with SI units.',
      batchId: 'batch-12-sci',
      subjectId: 'sub-12-phy',
      teacherId: 't-2',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-28',
      maxMarks: 30,
      attachmentName: 'Gauss_Law_Numericals.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-20T14:00:00+05:30',
    },
    {
      id: 'asg-5',
      title: 'Integration Practice Sheet (PYQ 2019–25)',
      instructions: 'Solve using substitution and properties of definite integrals. Mark doubts for Saturday clinic.',
      batchId: 'batch-12-sci',
      subjectId: 'sub-12-mat-s',
      teacherId: 't-4',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-30',
      maxMarks: 25,
      attachmentName: 'Definite_Integrals_PYQ.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-22T12:00:00+05:30',
    },
    {
      id: 'asg-6',
      title: 'Remedial Partnership Ratio Drill',
      instructions: 'Targeted individual practice sheet covering sacrificing ratio and hidden goodwill calculations.',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      targetType: 'individual',
      targetStudentIds: ['stu-12com-11'],
      dueDate: '2026-12-28',
      maxMarks: 15,
      attachmentName: 'Ratio_Remedial_Guide.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-24T13:00:00+05:30',
    },
    {
      id: 'asg-7',
      title: 'Quadratic Equations — Word Problems',
      instructions: 'Solve NCERT Ex 4.3 Q6–Q11 plus 3 exemplar age/speed questions.',
      batchId: 'batch-10-fnd',
      subjectId: 'sub-10-mat',
      teacherId: 't-4',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-28',
      maxMarks: 20,
      attachmentName: 'Quadratics_Board_Pack.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-22T16:00:00+05:30',
    },
    {
      id: 'asg-8',
      title: 'Force & Motion Numericals Worksheet',
      instructions: 'Calculate momentum and impulse for all 8 frictionless surface problems.',
      batchId: 'batch-9-fnd',
      subjectId: 'sub-9-sci',
      teacherId: 't-5',
      targetType: 'batch',
      targetStudentIds: [],
      dueDate: '2026-12-29',
      maxMarks: 20,
      attachmentName: 'Motion_Laws_Set1.pdf',
      attachmentType: 'PDF',
      createdAt: '2026-12-23T17:00:00+05:30',
    },
  ];

  // Seed submissions
  const submissions: AssignmentSubmission[] = [];
  assignments.forEach((asg) => {
    const targets =
      asg.targetType === 'individual' && asg.targetStudentIds.length
        ? students.filter((s) => asg.targetStudentIds.includes(s.id))
        : students.filter((s) => s.batchId === asg.batchId);

    targets.forEach((stu) => {
      let status: AssignmentSubmission['status'] = 'pending';
      let marksObtained: number | undefined;
      let feedback: string | undefined;
      let answerText: string | undefined;
      let fileName: string | undefined;
      let submittedAt: string | undefined;
      let evaluatedAt: string | undefined;

      if (asg.id === 'asg-1' && stu.id === 'stu-12com-18') {
        status = 'pending'; // Matches pitch deck ("Accountancy Practical Worksheet 3 — Pending")
      } else if (asg.id === 'asg-2' && stu.id === 'stu-12com-18') {
        status = 'evaluated'; // Matches pitch deck ("Economics Case Study Analysis — Approved/Evaluated")
        marksObtained = 18;
        feedback = 'Well-structured policy brief with strong local MSME linkage. Keep data citations consistent.';
        answerText = 'Submitted RBI repo rate analysis covering credit growth and transmission lag in rural Karnal.';
        fileName = 'Aarav_Economics_CaseStudy.pdf';
        submittedAt = '2026-12-21T19:40:00+05:30';
        evaluatedAt = '2026-12-23T11:15:00+05:30';
      } else if (asg.id === 'asg-1') {
        // Leave 4 pending/submitted for Ashish Rathi to check right away
        if (stu.rollNo <= 14) {
          status = 'evaluated';
          marksObtained = Math.round(asg.maxMarks * (0.68 + rand() * 0.28));
          feedback = 'Clean ledger postings. Double-check realisation expenses treatment.';
          submittedAt = '2026-12-24T18:10:00+05:30';
          evaluatedAt = '2026-12-25T12:00:00+05:30';
          fileName = `${stu.fullName.split(' ')[0]}_Worksheet3.pdf`;
        } else if (stu.rollNo <= 17) {
          status = 'submitted';
          answerText = 'All questions 14–22 completed with working notes attached.';
          fileName = `${stu.fullName.split(' ')[0]}_WS3_Scan.pdf`;
          submittedAt = '2026-12-25T20:15:00+05:30';
        }
      } else if (asg.id === 'asg-2') {
        status = rand() > 0.15 ? 'evaluated' : 'submitted';
        if (status === 'evaluated') {
          marksObtained = Math.round(asg.maxMarks * (0.65 + rand() * 0.3));
          feedback = 'Clear economic reasoning.';
          evaluatedAt = '2026-12-24T10:00:00+05:30';
        }
        submittedAt = '2026-12-21T17:30:00+05:30';
        fileName = `${stu.fullName.split(' ')[0]}_EcoBrief.pdf`;
      } else if (asg.id === 'asg-8' && stu.id === 'stu-9fnd-05') {
        status = 'evaluated';
        marksObtained = 19;
        feedback = 'Excellent neatness and accurate free-body diagrams, Ananya!';
        submittedAt = '2026-12-24T19:00:00+05:30';
        evaluatedAt = '2026-12-25T14:20:00+05:30';
      } else {
        const r = rand();
        if (r > 0.55) {
          status = 'evaluated';
          marksObtained = Math.round(asg.maxMarks * (0.6 + rand() * 0.36));
          feedback = 'Good work. Review highlighted steps.';
          submittedAt = '2026-12-24T18:00:00+05:30';
          evaluatedAt = '2026-12-25T10:00:00+05:30';
          fileName = `${stu.fullName.split(' ')[0]}_Work.pdf`;
        } else if (r > 0.32) {
          status = 'submitted';
          fileName = `${stu.fullName.split(' ')[0]}_Submission.pdf`;
          submittedAt = '2026-12-25T16:40:00+05:30';
        }
      }

      submissions.push({
        id: `sub-${asg.id}-${stu.id}`,
        assignmentId: asg.id,
        studentId: stu.id,
        status,
        answerText,
        fileName,
        submittedAt,
        marksObtained,
        feedback,
        evaluatedAt,
      });
    });
  });

  // Exams & Marks
  const exams: Exam[] = [
    {
      id: 'ex-12c-acc-ut2', title: 'Accountancy Unit Test 2', examType: 'Unit Test',
      batchId: 'batch-12-com', subjectId: 'sub-12-acc', teacherId: 't-1',
      examDate: '2026-12-12', maxMarks: 50, passingMarks: 17, isPublished: true,
      syllabusNote: 'Admission & Retirement of a Partner',
    },
    {
      id: 'ex-12c-bst-ut2', title: 'Business Studies Monthly Assessment', examType: 'Monthly Assessment',
      batchId: 'batch-12-com', subjectId: 'sub-12-bst', teacherId: 't-7',
      examDate: '2026-12-16', maxMarks: 50, passingMarks: 17, isPublished: true,
      syllabusNote: 'Nature of Management, Principles & Planning',
    },
    {
      id: 'ex-12c-eco-ut2', title: 'Economics Weekly Test 6', examType: 'Weekly Test',
      batchId: 'batch-12-com', subjectId: 'sub-12-eco', teacherId: 't-8',
      examDate: '2026-12-19', maxMarks: 40, passingMarks: 14, isPublished: true,
      syllabusNote: 'National Income & Money Banking',
    },
    {
      id: 'ex-12c-eng-ut2', title: 'English Core Half-Yearly Mock', examType: 'Half-Yearly',
      batchId: 'batch-12-com', subjectId: 'sub-12-eng-c', teacherId: 't-3',
      examDate: '2026-12-21', maxMarks: 80, passingMarks: 27, isPublished: true,
      syllabusNote: 'Reading, Writing & Flamingo Ch 1–5',
    },
    {
      id: 'ex-12c-acc-wt7', title: 'Accountancy Weekly Test 7 (Draft)', examType: 'Weekly Test',
      batchId: 'batch-12-com', subjectId: 'sub-12-acc', teacherId: 't-1',
      examDate: '2026-12-28', maxMarks: 50, passingMarks: 17, isPublished: false,
      syllabusNote: 'Dissolution of Partnership Firm & Company Shares',
    },
    {
      id: 'ex-12s-phy-ut2', title: 'Physics Electrostatics Unit Test', examType: 'Unit Test',
      batchId: 'batch-12-sci', subjectId: 'sub-12-phy', teacherId: 't-2',
      examDate: '2026-12-15', maxMarks: 50, passingMarks: 17, isPublished: true,
    },
    {
      id: 'ex-12s-che-ut2', title: 'Chemistry Kinetics Mock Test', examType: 'Mock Test',
      batchId: 'batch-12-sci', subjectId: 'sub-12-che', teacherId: 't-6',
      examDate: '2026-12-18', maxMarks: 70, passingMarks: 23, isPublished: true,
    },
    {
      id: 'ex-12s-mat-ut2', title: 'Mathematics Calculus Assessment', examType: 'Monthly Assessment',
      batchId: 'batch-12-sci', subjectId: 'sub-12-mat-s', teacherId: 't-4',
      examDate: '2026-12-22', maxMarks: 80, passingMarks: 27, isPublished: true,
    },
    {
      id: 'ex-11c-acc-ut2', title: 'Class 11 Accountancy Unit Test 2', examType: 'Unit Test',
      batchId: 'batch-11-com', subjectId: 'sub-11-acc', teacherId: 't-1',
      examDate: '2026-12-17', maxMarks: 50, passingMarks: 17, isPublished: true,
    },
    {
      id: 'ex-11s-phy-ut2', title: 'Class 11 Physics Laws of Motion Test', examType: 'Unit Test',
      batchId: 'batch-11-sci', subjectId: 'sub-11-phy', teacherId: 't-2',
      examDate: '2026-12-18', maxMarks: 50, passingMarks: 17, isPublished: true,
    },
    {
      id: 'ex-10f-mat-pre', title: 'Class 10 Maths Pre-Board Mock', examType: 'Mock Test',
      batchId: 'batch-10-fnd', subjectId: 'sub-10-mat', teacherId: 't-4',
      examDate: '2026-12-19', maxMarks: 80, passingMarks: 27, isPublished: true,
    },
    {
      id: 'ex-9f-sci-ut2', title: 'Class 9 Science Unit Test 2', examType: 'Unit Test',
      batchId: 'batch-9-fnd', subjectId: 'sub-9-sci', teacherId: 't-5',
      examDate: '2026-12-20', maxMarks: 50, passingMarks: 17, isPublished: true,
    },
  ];

  const examMarks: ExamMark[] = [];
  exams
    .filter((ex) => ex.isPublished)
    .forEach((ex) => {
      const bStudents = students.filter((s) => s.batchId === ex.batchId);
      bStudents.forEach((stu) => {
        let pct: number;
        if (stu.id === 'stu-12com-18') {
          if (ex.id === 'ex-12c-acc-ut2') pct = 0.88; // Exact 44 / 50 (88%) from pitch deck!
          else if (ex.id === 'ex-12c-bst-ut2') pct = 0.84;
          else if (ex.id === 'ex-12c-eco-ut2') pct = 0.65; // Slightly weaker so AI suggests Economics revision
          else pct = 0.90;
        } else if (stu.id === 'stu-9fnd-05') {
          pct = 0.92;
        } else if (criticalIds.has(stu.id)) {
          pct = 0.28 + rand() * 0.19;
        } else if (atRiskIds.has(stu.id)) {
          pct = 0.42 + rand() * 0.18;
        } else {
          pct = 0.58 + rand() * 0.36;
        }
        const marks = Math.min(ex.maxMarks, Math.round(ex.maxMarks * pct));
        const remark =
          pct >= 0.85
            ? 'Consistent conceptual clarity and neat presentation.'
            : pct >= 0.65
              ? 'Good progress. Practice time-bound numericals for 90+.'
              : pct >= 0.4
                ? 'Needs focused revision on core fundamentals and doubt clinic.'
                : 'Immediate extra coaching recommended. Parent meeting advised.';
        examMarks.push({
          id: `mk-${ex.id}-${stu.id}`,
          examId: ex.id,
          studentId: stu.id,
          marksObtained: marks,
          teacherRemark: remark,
          enteredAt: `${ex.examDate}T18:00:00+05:30`,
        });
      });
    });

  // Fee Structures
  const feeStructures: FeeStructure[] = [
    { id: 'fs-9', classLevel: 9, stream: 'Foundation', monthlyFee: 2800, quarterlyFee: 8100, annualFee: 31000, admissionFee: 2500, examFee: 600 },
    { id: 'fs-10', classLevel: 10, stream: 'Foundation', monthlyFee: 3200, quarterlyFee: 9300, annualFee: 35500, admissionFee: 2500, examFee: 800 },
    { id: 'fs-11c', classLevel: 11, stream: 'Commerce', monthlyFee: 3800, quarterlyFee: 11000, annualFee: 42000, admissionFee: 3000, examFee: 1000 },
    { id: 'fs-11s', classLevel: 11, stream: 'Science', monthlyFee: 4400, quarterlyFee: 12800, annualFee: 49000, admissionFee: 3000, examFee: 1000 },
    { id: 'fs-12c', classLevel: 12, stream: 'Commerce', monthlyFee: 4200, quarterlyFee: 12200, annualFee: 46500, admissionFee: 3000, examFee: 1200 },
    { id: 'fs-12s', classLevel: 12, stream: 'Science', monthlyFee: 4800, quarterlyFee: 13900, annualFee: 53000, admissionFee: 3000, examFee: 1200 },
  ];

  const feeInvoices: FeeInvoice[] = [];
  const feePayments: FeePayment[] = [];
  let invCounter = 4100;
  let recCounter = 9200;

  students.forEach((stu) => {
    const batch = batches.find((b) => b.id === stu.batchId)!;
    const fs = feeStructures.find((f) => f.classLevel === batch.classLevel && f.stream === batch.stream)!;
    const base = fs.monthlyFee;
    const schol = Math.round((base * stu.scholarshipPercent) / 100);

    // November 2026 (Mostly Paid)
    const novId = `inv-nov-${stu.id}`;
    const novNet = base - schol;
    feeInvoices.push({
      id: novId,
      invoiceNo: `BSA-INV-${invCounter++}`,
      studentId: stu.id,
      batchId: stu.batchId,
      title: 'November 2026 Tuition Fee',
      planType: 'monthly',
      amount: base,
      discount: 0,
      scholarship: schol,
      lateFee: 0,
      paidAmount: novNet,
      dueDate: '2026-11-10',
      status: 'paid',
      remindersSent: 0,
    });
    feePayments.push({
      id: `pay-nov-${stu.id}`,
      receiptNo: `BSA-REC-${recCounter++}`,
      invoiceId: novId,
      studentId: stu.id,
      amount: novNet,
      mode: rand() > 0.4 ? 'UPI (Demo)' : rand() > 0.5 ? 'Net Banking (Demo)' : 'Cash (Counter)',
      transactionRef: `DEMO-TXN-${Math.floor(10000000 + rand() * 89999999)}`,
      paidAt: `2026-11-0${1 + Math.floor(rand() * 8)}T11:15:00+05:30`,
      isDemo: true,
      recordedBy: 'Accounts Desk',
    });

    // December 2026 (Mix of paid, partial, pending, overdue for realistic collection dashboard)
    const decId = `inv-dec-${stu.id}`;
    const decDue = '2026-12-28';
    const decNet = base - schol;
    let status: FeeInvoice['status'] = 'paid';
    let paidAmt = decNet;
    let lateFee = 0;
    let dueDate = decDue;

    if (stu.id === 'stu-12com-18') {
      // Aarav Gupta: clean upcoming pending fee so Scenario 3 works effortlessly!
      status = 'pending';
      paidAmt = 0;
      dueDate = '2026-12-31';
    } else if (stu.id === 'stu-9fnd-05') {
      status = 'paid';
      paidAmt = decNet;
    } else {
      const r = rand();
      if (r < 0.62) {
        status = 'paid';
        paidAmt = decNet;
      } else if (r < 0.74) {
        status = 'partial';
        paidAmt = Math.round(decNet * 0.5);
      } else if (r < 0.88) {
        status = 'pending';
        paidAmt = 0;
      } else {
        status = 'overdue';
        paidAmt = 0;
        lateFee = 200;
        dueDate = '2026-12-10';
      }
    }

    feeInvoices.push({
      id: decId,
      invoiceNo: `BSA-INV-${invCounter++}`,
      studentId: stu.id,
      batchId: stu.batchId,
      title: 'December 2026 Tuition Fee',
      planType: 'monthly',
      amount: base,
      discount: 0,
      scholarship: schol,
      lateFee,
      paidAmount: paidAmt,
      dueDate,
      status,
      remindersSent: status === 'overdue' ? 2 : status === 'pending' ? 1 : 0,
      lastReminderAt: status === 'overdue' || status === 'pending' ? '2026-12-22T10:00:00+05:30' : undefined,
    });

    if (paidAmt > 0) {
      feePayments.push({
        id: `pay-dec-${stu.id}`,
        receiptNo: `BSA-REC-${recCounter++}`,
        invoiceId: decId,
        studentId: stu.id,
        amount: paidAmt,
        mode: rand() > 0.35 ? 'UPI (Demo)' : 'Card (Demo)',
        transactionRef: `DEMO-TXN-${Math.floor(10000000 + rand() * 89999999)}`,
        paidAt: `2026-12-0${2 + Math.floor(rand() * 7)}T14:30:00+05:30`,
        isDemo: true,
        recordedBy: 'Accounts Desk',
      });
    }
  });

  // Live Classes
  const liveClasses: LiveClass[] = [
    {
      id: 'live-1',
      title: 'Business Studies — Chapter 4: Planning & Organising',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-bst',
      teacherId: 't-7',
      scheduledDate: TODAY_ISO,
      startTime: '10:00',
      endTime: '11:15',
      provider: 'Google Meet',
      meetingUrl: 'https://meet.google.com/demo-bsa-12com-bst',
      status: 'live',
      chapterHint: 'Types of Plans & Delegation Process',
    },
    {
      id: 'live-2',
      title: 'Accountancy Doubt Clinic — Dissolution Ledgers',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      scheduledDate: TODAY_ISO,
      startTime: '17:00',
      endTime: '18:00',
      provider: 'Zoom',
      meetingUrl: 'https://zoom.us/j/demo-bsa-acc',
      status: 'upcoming',
      chapterHint: 'Realisation A/c Edge Cases & Garner vs Murray Intro',
    },
    {
      id: 'live-3',
      title: 'Physics Revision — Gauss Law Applications',
      batchId: 'batch-12-sci',
      subjectId: 'sub-12-phy',
      teacherId: 't-2',
      scheduledDate: TODAY_ISO,
      startTime: '11:00',
      endTime: '12:15',
      provider: 'Zoom',
      meetingUrl: 'https://zoom.us/j/demo-bsa-phy',
      status: 'upcoming',
      chapterHint: 'Charged Shell & Infinite Sheet Problems',
    },
    {
      id: 'live-4',
      title: 'Class 11 Physics — Newton Laws Live Lab',
      batchId: 'batch-11-sci',
      subjectId: 'sub-11-phy',
      teacherId: 't-2',
      scheduledDate: TODAY_ISO,
      startTime: '15:00',
      endTime: '16:00',
      provider: 'Google Meet',
      meetingUrl: 'https://meet.google.com/demo-bsa-11phy',
      status: 'upcoming',
      chapterHint: 'Pulley Constraints & Free Body Diagrams',
    },
    {
      id: 'live-5',
      title: 'Class 10 Maths — Board Sample Paper Walkthrough',
      batchId: 'batch-10-fnd',
      subjectId: 'sub-10-mat',
      teacherId: 't-4',
      scheduledDate: TODAY_ISO,
      startTime: '18:30',
      endTime: '19:45',
      provider: 'Google Meet',
      meetingUrl: 'https://meet.google.com/demo-bsa-10mat',
      status: 'upcoming',
      chapterHint: 'Case Study Questions (Section E)',
    },
  ];

  // Recorded Classes (clearly marked sample content, with revision quizzes!)
  const recordedClasses: RecordedClass[] = [
    {
      id: 'rec-1',
      title: 'Partnership Accounts — Goodwill Valuation Methods',
      chapterTitle: 'Chapter 3: Reconstitution of Partnership',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-acc',
      teacherId: 't-1',
      durationMinutes: 46,
      recordedDate: '2026-12-22', // Matches Aarav's missed session date!
      description: 'Sample recorded walkthrough covering Average Profit, Super Profit, and Capitalisation methods with 4 solved board illustrations.',
      notesFile: 'Goodwill_Valuation_Summary.pdf',
      isSample: true,
      quiz: [
        {
          id: 'q1',
          question: 'Which formula correctly computes Super Profit?',
          options: [
            'Actual Average Profit − Normal Profit',
            'Normal Profit − Actual Average Profit',
            'Total Assets − Current Liabilities',
            'Capital Employed × Number of Years Purchase',
          ],
          correctIndex: 0,
        },
        {
          id: 'q2',
          question: 'If capital employed is ₹4,00,000, normal rate of return is 10%, and average profit is ₹55,000, what is the Super Profit?',
          options: ['₹40,000', '₹15,000', '₹25,000', '₹5,500'],
          correctIndex: 1,
        },
        {
          id: 'q3',
          question: 'Hidden goodwill in admission is inferred from:',
          options: [
            'Bank passbook closing balance',
            'Excess of implied total capital over combined adjusted capital',
            'Opening stock valuation',
            'Old partners salary account',
          ],
          correctIndex: 1,
        },
      ],
    },
    {
      id: 'rec-2',
      title: 'National Income — Expenditure & Income Method',
      chapterTitle: 'Chapter 4: Measurement of National Income',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-eco',
      teacherId: 't-8',
      durationMinutes: 52,
      recordedDate: '2026-12-19',
      description: 'Sample revision session comparing precautions for Income vs Expenditure methods and GDP deflator numericals.',
      notesFile: 'National_Income_Formulas.pdf',
      isSample: true,
      quiz: [
        {
          id: 'q1',
          question: 'Transfer payments like old-age pensions are:',
          options: ['Included in NDP_FC', 'Excluded from National Income', 'Added to Net Exports', 'Included in Operating Surplus'],
          correctIndex: 1,
        },
        {
          id: 'q2',
          question: 'Which item converts GDP_MP to GNP_FC?',
          options: ['− Depreciation + NFIA', '+ NFIA − Net Indirect Taxes', '+ Subsidies only', '− Exports + Imports'],
          correctIndex: 1,
        },
      ],
    },
    {
      id: 'rec-3',
      title: 'Planning Process & Limitations — Board Case Tricks',
      chapterTitle: 'Chapter 4: Planning and Organising',
      batchId: 'batch-12-com',
      subjectId: 'sub-12-bst',
      teacherId: 't-7',
      durationMinutes: 38,
      recordedDate: '2026-12-20',
      description: 'Sample lecture with keyword cues to spot Objective, Strategy, Policy, Procedure, Rule, and Budget inside CBSE case studies.',
      notesFile: 'BST_Planning_Keywords.pdf',
      isSample: true,
      quiz: [
        {
          id: 'q1',
          question: 'A "No Smoking inside campus" notice represents which type of plan?',
          options: ['Policy', 'Procedure', 'Rule', 'Strategy'],
          correctIndex: 2,
        },
      ],
    },
    {
      id: 'rec-4',
      title: 'Electrostatics — Gauss Law & Symmetry Tricks',
      chapterTitle: 'Unit 1: Electrostatics',
      batchId: 'batch-12-sci',
      subjectId: 'sub-12-phy',
      teacherId: 't-2',
      durationMinutes: 58,
      recordedDate: '2026-12-21',
      description: 'Sample lecture deriving electric field due to infinite line charge, thin sheet, and spherical shell.',
      notesFile: 'Gauss_Law_Derivations.pdf',
      isSample: true,
      quiz: [
        {
          id: 'q1',
          question: 'Electric field inside a uniformly charged hollow conducting sphere is:',
          options: ['Constant non-zero', 'Zero', 'Proportional to r', 'Inversely proportional to r²'],
          correctIndex: 1,
        },
      ],
    },
    {
      id: 'rec-5',
      title: 'Definite Integration — King Property Masterclass',
      chapterTitle: 'Chapter 7: Integrals',
      batchId: 'batch-12-sci',
      subjectId: 'sub-12-mat-s',
      teacherId: 't-4',
      durationMinutes: 50,
      recordedDate: '2026-12-23',
      description: 'Sample problem-solving lecture on P4 property with trigonometric symmetry questions.',
      notesFile: 'Definite_Integrals_Sheet.pdf',
      isSample: true,
      quiz: [
        {
          id: 'q1',
          question: 'Value of ∫(0 to π/2) sin²x / (sin²x + cos²x) dx is:',
          options: ['π/2', 'π/4', '0', '1'],
          correctIndex: 1,
        },
      ],
    },
    {
      id: 'rec-6',
      title: 'Force & Laws of Motion — Momentum Conservation',
      chapterTitle: 'Chapter 8: Force and Laws of Motion',
      batchId: 'batch-9-fnd',
      subjectId: 'sub-9-sci',
      teacherId: 't-5',
      durationMinutes: 35,
      recordedDate: '2026-12-22',
      description: 'Sample foundation class explaining Newton’s three laws with recoil velocity examples.',
      notesFile: 'Force_Momentum_Notes.pdf',
      isSample: true,
      quiz: [
        {
          id: 'q1',
          question: 'SI unit of momentum is:',
          options: ['kg·m/s²', 'kg·m/s', 'N·m', 'J/s'],
          correctIndex: 1,
        },
      ],
    },
  ];

  // Recovery progress (Aarav started watching rec-1 at 35%, quiz pending — ideal for live demo!)
  const recoveryProgress: RecoveryProgress[] = [
    {
      id: 'rp-aarav-rec1',
      studentId: 'stu-12com-18',
      recordingId: 'rec-1',
      watchPercent: 35,
      quizCompleted: false,
      completed: false,
      updatedAt: '2026-12-24T19:10:00+05:30',
    },
    {
      id: 'rp-aarav-rec2',
      studentId: 'stu-12com-18',
      recordingId: 'rec-2',
      watchPercent: 100,
      quizCompleted: true,
      quizScore: 100,
      completed: true,
      updatedAt: '2026-12-21T16:40:00+05:30',
    },
  ];

  // Syllabus chapters
  const syllabus: SyllabusChapter[] = [
    {
      id: 'syl-1', classLevel: 12, subjectId: 'sub-12-acc', batchId: 'batch-12-com',
      unitName: 'Unit 1: Partnership Firms', chapterNo: 1, title: 'Fundamentals of Partnership',
      status: 'revised', notesAttachment: 'Ch1_Fundamentals.pdf', updatedAt: '2026-11-28',
      topics: [
        { id: 't1', name: 'Partnership Deed & Profit Sharing', completed: true },
        { id: 't2', name: 'P&L Appropriation Account', completed: true },
        { id: 't3', name: 'Interest on Capital & Drawings', completed: true },
        { id: 't4', name: 'Past Adjustments & Guarantee', completed: true },
      ],
    },
    {
      id: 'syl-2', classLevel: 12, subjectId: 'sub-12-acc', batchId: 'batch-12-com',
      unitName: 'Unit 1: Partnership Firms', chapterNo: 3, title: 'Reconstitution & Goodwill Valuation',
      status: 'completed', notesAttachment: 'Goodwill_Valuation_Summary.pdf', lectureLinkedId: 'rec-1', updatedAt: '2026-12-22',
      topics: [
        { id: 't1', name: 'Average & Super Profit Methods', completed: true },
        { id: 't2', name: 'Capitalisation Method', completed: true },
        { id: 't3', name: 'Hidden Goodwill Treatment', completed: true },
      ],
    },
    {
      id: 'syl-3', classLevel: 12, subjectId: 'sub-12-acc', batchId: 'batch-12-com',
      unitName: 'Unit 1: Partnership Firms', chapterNo: 5, title: 'Dissolution of Partnership Firm',
      status: 'in_progress', notesAttachment: 'Dissolution_Worksheet_3.pdf', updatedAt: '2026-12-25',
      topics: [
        { id: 't1', name: 'Realisation Account Format', completed: true },
        { id: 't2', name: 'Settlement of Liabilities', completed: true },
        { id: 't3', name: 'Partner Loan & Capital Accounts', completed: false },
        { id: 't4', name: 'Journal Entry Board Drills', completed: false },
      ],
    },
    {
      id: 'syl-4', classLevel: 12, subjectId: 'sub-12-bst', batchId: 'batch-12-com',
      unitName: 'Unit 2: Functions of Management', chapterNo: 4, title: 'Planning and Organising',
      status: 'in_progress', notesAttachment: 'BST_Planning_Keywords.pdf', lectureLinkedId: 'rec-3', updatedAt: '2026-12-24',
      topics: [
        { id: 't1', name: 'Features & Limitations of Planning', completed: true },
        { id: 't2', name: 'Types of Plans (Standing vs Single-use)', completed: true },
        { id: 't3', name: 'Delegation & Decentralisation', completed: false },
      ],
    },
    {
      id: 'syl-5', classLevel: 12, subjectId: 'sub-12-eco', batchId: 'batch-12-com',
      unitName: 'Unit 1: Macroeconomics', chapterNo: 4, title: 'Measurement of National Income',
      status: 'completed', lectureLinkedId: 'rec-2', updatedAt: '2026-12-20',
      topics: [
        { id: 't1', name: 'Value Added Method', completed: true },
        { id: 't2', name: 'Income & Expenditure Method', completed: true },
        { id: 't3', name: 'Nominal vs Real GDP', completed: true },
      ],
    },
    {
      id: 'syl-6', classLevel: 12, subjectId: 'sub-12-phy', batchId: 'batch-12-sci',
      unitName: 'Unit 1: Electrostatics', chapterNo: 1, title: 'Electric Charges, Fields & Gauss Law',
      status: 'revised', lectureLinkedId: 'rec-4', updatedAt: '2026-12-21',
      topics: [
        { id: 't1', name: 'Coulomb Law & Superposition', completed: true },
        { id: 't2', name: 'Electric Dipole Torque', completed: true },
        { id: 't3', name: 'Gauss Law Applications', completed: true },
      ],
    },
    {
      id: 'syl-7', classLevel: 12, subjectId: 'sub-12-mat-s', batchId: 'batch-12-sci',
      unitName: 'Unit 3: Calculus', chapterNo: 7, title: 'Integrals & Definite Properties',
      status: 'in_progress', lectureLinkedId: 'rec-5', updatedAt: '2026-12-24',
      topics: [
        { id: 't1', name: 'Integration by Parts', completed: true },
        { id: 't2', name: 'Partial Fractions', completed: true },
        { id: 't3', name: 'Properties P0–P7', completed: false },
      ],
    },
    {
      id: 'syl-8', classLevel: 11, subjectId: 'sub-11-acc', batchId: 'batch-11-com',
      unitName: 'Unit 2: Accounting Process', chapterNo: 4, title: 'Journal, Ledger & Trial Balance',
      status: 'in_progress', updatedAt: '2026-12-22',
      topics: [
        { id: 't1', name: 'Rules of Debit & Credit', completed: true },
        { id: 't2', name: 'Subsidiary Books', completed: true },
        { id: 't3', name: 'Errors & Suspense Account', completed: false },
      ],
    },
    {
      id: 'syl-9', classLevel: 10, subjectId: 'sub-10-mat', batchId: 'batch-10-fnd',
      unitName: 'Unit 2: Algebra', chapterNo: 4, title: 'Quadratic Equations',
      status: 'completed', updatedAt: '2026-12-21',
      topics: [
        { id: 't1', name: 'Factorisation & Discriminant', completed: true },
        { id: 't2', name: 'Nature of Roots', completed: true },
        { id: 't3', name: 'Board Word Problems', completed: true },
      ],
    },
    {
      id: 'syl-10', classLevel: 9, subjectId: 'sub-9-sci', batchId: 'batch-9-fnd',
      unitName: 'Unit 3: Motion & Force', chapterNo: 8, title: 'Force and Laws of Motion',
      status: 'in_progress', lectureLinkedId: 'rec-6', updatedAt: '2026-12-23',
      topics: [
        { id: 't1', name: 'Inertia & First Law', completed: true },
        { id: 't2', name: 'Second Law Numericals', completed: true },
        { id: 't3', name: 'Action–Reaction Pairs', completed: false },
      ],
    },
  ];

  // Study Materials Repository
  const studyMaterials: StudyMaterial[] = [
    { id: 'mat-1', title: 'Partnership Dissolution Master Notes', subjectId: 'sub-12-acc', classLevel: 12, batchId: 'batch-12-com', type: 'PDF Notes', sizeLabel: '2.4 MB', uploadedBy: 'Ashish Rathi', uploadedAt: '2026-12-21', downloads: 38 },
    { id: 'mat-2', title: 'Macroeconomics Formula Compendium', subjectId: 'sub-12-eco', classLevel: 12, batchId: 'batch-12-com', type: 'Formula Sheet', sizeLabel: '1.1 MB', uploadedBy: 'Sandeep Hooda', uploadedAt: '2026-12-18', downloads: 44 },
    { id: 'mat-3', title: 'CBSE Class 12 Accountancy PYQ (2020–25)', subjectId: 'sub-12-acc', classLevel: 12, batchId: 'batch-12-com', type: 'PYQ Paper', sizeLabel: '4.8 MB', uploadedBy: 'Ashish Rathi', uploadedAt: '2026-12-12', downloads: 51 },
    { id: 'mat-4', title: 'Electrostatics & Capacitance Derivations', subjectId: 'sub-12-phy', classLevel: 12, batchId: 'batch-12-sci', type: 'PDF Notes', sizeLabel: '3.2 MB', uploadedBy: 'Vishal', uploadedAt: '2026-12-20', downloads: 29 },
    { id: 'mat-5', title: 'Definite Integrals Quick Reference', subjectId: 'sub-12-mat-s', classLevel: 12, batchId: 'batch-12-sci', type: 'Formula Sheet', sizeLabel: '0.9 MB', uploadedBy: 'Gourav Sharma', uploadedAt: '2026-12-23', downloads: 33 },
    { id: 'mat-6', title: 'Class 10 Maths Pre-Board Model Set', subjectId: 'sub-10-mat', classLevel: 10, batchId: 'batch-10-fnd', type: 'Worksheet', sizeLabel: '1.7 MB', uploadedBy: 'Gourav Sharma', uploadedAt: '2026-12-19', downloads: 42 },
    { id: 'mat-7', title: 'Class 9 Science Diagram Workbook', subjectId: 'sub-9-sci', classLevel: 9, batchId: 'batch-9-fnd', type: 'Presentation', sizeLabel: '5.1 MB', uploadedBy: 'Priya Bansal', uploadedAt: '2026-12-15', downloads: 26 },
  ];

  // Announcements
  const announcements: Announcement[] = [
    {
      id: 'ann-1',
      title: 'Pre-Board Revision Schedule — January 2027',
      body: 'Full-syllabus mock tests for Classes 10 & 12 begin on 05 Jan 2027. Detailed seating chart and reporting times (08:15 AM sharp at Sector 7 campus) have been uploaded to the Academic Calendar.',
      audience: 'all',
      priority: 'important',
      authorName: 'Dr. Vikramjit S. Rana',
      authorRole: 'admin',
      createdAt: '2026-12-25T16:30:00+05:30',
    },
    {
      id: 'ann-2',
      title: 'Parent-Teacher Meeting (PTM) — 02 Jan 2027',
      body: 'We warmly invite parents of all batches (Classes 9–12) to collect term progress cards and discuss board readiness between 10:00 AM and 01:30 PM at Sector 7, Karnal.',
      audience: 'parents',
      priority: 'important',
      authorName: 'Dr. Vikramjit S. Rana',
      authorRole: 'admin',
      createdAt: '2026-12-24T11:00:00+05:30',
    },
    {
      id: 'ann-3',
      title: 'Accountancy Extra Doubt Session Today',
      body: 'Students needing help with Realisation Account entries may join today’s live Zoom doubt clinic at 05:00 PM directly from the Live Classes tab.',
      audience: 'batch',
      targetBatchId: 'batch-12-com',
      priority: 'normal',
      authorName: 'Ashish Rathi',
      authorRole: 'teacher',
      createdAt: '2026-12-26T08:05:00+05:30',
    },
  ];

  // Notifications
  const notifications: NotificationItem[] = [
    {
      id: 'not-1',
      recipientRole: 'parent',
      recipientId: 'par-gupta',
      title: 'Accountancy Unit Test 2 Results Published',
      message: 'Aarav Gupta scored 44 / 50 (88% · Grade A2) in Accountancy Unit Test 2. Teacher remark: Consistent conceptual clarity and neat presentation.',
      category: 'exam',
      channel: 'whatsapp',
      deliveryStatus: 'simulated',
      isRead: false,
      createdAt: '2026-12-25T18:20:00+05:30',
    },
    {
      id: 'not-2',
      recipientRole: 'parent',
      recipientId: 'par-gupta',
      title: 'December Fee Installment Approaching Due Date',
      message: 'Dear Parent, this is a gentle reminder that the fee installment for your ward is approaching its due date. Kindly complete the payment at your convenience. Please contact our office if you require any assistance. Thank you for your continued support.',
      category: 'fees',
      channel: 'whatsapp',
      deliveryStatus: 'simulated',
      isRead: false,
      createdAt: '2026-12-24T10:00:00+05:30',
    },
    {
      id: 'not-3',
      recipientRole: 'student',
      recipientId: 'stu-12com-18',
      title: 'Catch-Up Lecture Ready: Goodwill Valuation',
      message: 'You missed Accountancy on 22 Dec 2026. The sample recorded class and 3-question revision quiz are ready in Catch Up Learning.',
      category: 'recording',
      channel: 'in_app',
      deliveryStatus: 'delivered',
      isRead: false,
      createdAt: '2026-12-23T09:10:00+05:30',
    },
    {
      id: 'not-4',
      recipientRole: 'admin',
      recipientId: 'admin-1',
      title: '2 Attendance Correction Requests Pending',
      message: 'Teachers Ashish Rathi and Vishal submitted correction requests awaiting Director approval.',
      category: 'attendance',
      channel: 'in_app',
      deliveryStatus: 'delivered',
      isRead: false,
      createdAt: '2026-12-24T15:15:00+05:30',
    },
    {
      id: 'not-5',
      recipientRole: 'teacher',
      recipientId: 't-1',
      title: '3 Pending QR Attendance Scans',
      message: 'Students scanned the dynamic session QR for Class 12 Commerce Accountancy. Review and verify in Attendance.',
      category: 'attendance',
      channel: 'in_app',
      deliveryStatus: 'delivered',
      isRead: false,
      createdAt: '2026-12-26T08:42:00+05:30',
    },
    {
      id: 'not-6',
      recipientRole: 'student',
      recipientId: 'stu-12com-18',
      title: 'Homework Due Today: Practical Worksheet 3',
      message: 'Accountancy Practical Worksheet 3 (25 marks) is due today. Submit PDF or written answer inside Assignments.',
      category: 'homework',
      channel: 'push',
      deliveryStatus: 'simulated',
      isRead: false,
      createdAt: '2026-12-26T07:30:00+05:30',
    },
  ];

  const notificationTemplates: NotificationTemplate[] = [
    {
      id: 'tpl-1', key: 'student_absent', label: 'Student Absent Alert', channel: 'whatsapp', enabled: true,
      subject: 'Attendance Update — B.S. Academy',
      body: "Dear Parent, we would like to inform you that your ward was marked absent from today's scheduled class. We hope everything is well. Kindly contact the academy if you need any assistance. Regards, B.S. Academy.",
    },
    {
      id: 'tpl-2', key: 'student_late', label: 'Student Late Arrival', channel: 'sms', enabled: true,
      subject: 'Late Arrival Notice',
      body: 'Dear Parent, your ward arrived late for today’s scheduled class at B.S. Academy, Sector 7, Karnal. Kindly encourage punctual arrival.',
    },
    {
      id: 'tpl-3', key: 'fee_due', label: 'Fee Approaching Due Date', channel: 'whatsapp', enabled: true,
      subject: 'Gentle Fee Reminder',
      body: 'Dear Parent, this is a gentle reminder that the fee installment for your ward is approaching its due date. Kindly complete the payment at your convenience. Please contact our office if you require any assistance. Thank you for your continued support.',
    },
    {
      id: 'tpl-4', key: 'fee_paid', label: 'Payment Received & Receipt', channel: 'email', enabled: true,
      subject: 'Fee Receipt Generated',
      body: 'Dear Parent, we have received your fee payment. Your official receipt is ready for download inside the Parent Portal.',
    },
    {
      id: 'tpl-5', key: 'marks_published', label: 'Exam Marks Published', channel: 'whatsapp', enabled: true,
      subject: 'Assessment Results Published',
      body: 'Dear Parent, results and teacher remarks for your ward’s latest test have been published inside B.S. Academy Campus OS.',
    },
    {
      id: 'tpl-6', key: 'timetable_change', label: 'Class Rescheduled', channel: 'push', enabled: true,
      subject: 'Timetable Update',
      body: 'A scheduled class has been updated. Please review the latest time and room inside your timetable.',
    },
    {
      id: 'tpl-7', key: 'recording_uploaded', label: 'Catch-Up Recording Uploaded', channel: 'in_app', enabled: true,
      subject: 'New Lecture Recording Available',
      body: 'A recorded lecture has been uploaded under Catch Up Learning along with notes and a revision quiz.',
    },
    {
      id: 'tpl-8', key: 'homework_assigned', label: 'Homework Assigned', channel: 'in_app', enabled: true,
      subject: 'New Assignment Posted',
      body: 'A new homework assignment has been posted. Please verify instructions and submission deadline.',
    },
  ];

  const leaveRequests: LeaveRequest[] = [
    {
      id: 'lv-1',
      studentId: 'stu-12com-18',
      parentId: 'par-gupta',
      fromDate: '2026-12-22',
      toDate: '2026-12-22',
      reason: 'Family medical appointment at Karnal Civil Lines clinic.',
      status: 'approved',
      reviewedBy: 'Ashish Rathi',
      createdAt: '2026-12-21T20:10:00+05:30',
    },
  ];

  const messages: MessageThreadItem[] = [
    {
      id: 'msg-1',
      parentId: 'par-gupta',
      studentId: 'stu-12com-18',
      teacherId: 't-1',
      senderRole: 'parent',
      senderName: 'Sunita Gupta',
      body: 'Namaste Sir, Aarav missed the 22 Dec Goodwill class due to a clinic visit. Should he review the worksheet before Monday?',
      createdAt: '2026-12-23T17:15:00+05:30',
    },
    {
      id: 'msg-2',
      parentId: 'par-gupta',
      studentId: 'stu-12com-18',
      teacherId: 't-1',
      senderRole: 'teacher',
      senderName: 'Ashish Rathi',
      body: 'Namaste Sunita ji! No worries — I linked the Goodwill Valuation recording and quiz directly under his Catch Up Learning tab. Once he finishes it, he will be fully ready.',
      createdAt: '2026-12-23T18:02:00+05:30',
    },
  ];

  const calendarEvents: CalendarEvent[] = [
    { id: 'cal-1', title: 'Accountancy Weekly Test 7', date: '2026-12-28', type: 'exam', batchLabel: 'Class 12 Commerce', description: 'Dissolution & Company Shares (50 marks).' },
    { id: 'cal-2', title: 'Fee Installment Due (Dec)', date: '2026-12-31', type: 'deadline', batchLabel: 'All Batches', description: 'Monthly tuition fee installment deadline.' },
    { id: 'cal-3', title: 'Parent-Teacher Meeting (PTM)', date: '2027-01-02', type: 'ptm', batchLabel: 'Classes 9–12', description: '10:00 AM – 01:30 PM at Sector 7 Campus.' },
    { id: 'cal-4', title: 'Pre-Board Mock Series Begins', date: '2027-01-05', type: 'exam', batchLabel: 'Classes 10 & 12', description: 'Full CBSE board-pattern written mocks.' },
    { id: 'cal-5', title: 'Republic Day Holiday', date: '2027-01-26', type: 'holiday', batchLabel: 'All Batches', description: 'Campus closed. Recorded revision playlists remain live.' },
    { id: 'cal-6', title: 'Annual Career & Stream Counselling', date: '2027-02-07', type: 'event', batchLabel: 'Classes 10 & 12', description: 'Guidance workshop with alumni and faculty.' },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'log-1', actorName: 'Dr. Vikramjit S. Rana', actorRole: 'admin',
      action: 'RESULTS_PUBLISHED', entityType: 'exam', entityId: 'ex-12c-acc-ut2',
      details: 'Published Accountancy Unit Test 2 results for 20 students in Class 12 Commerce.',
      createdAt: '2026-12-25T18:18:00+05:30',
    },
    {
      id: 'log-2', actorName: 'Ashish Rathi', actorRole: 'teacher',
      action: 'QR_SESSION_OPENED', entityType: 'attendance_session', entityId: today12ComSessId,
      details: 'Generated dynamic QR token BSA-12COM-ACC-2612-K9X4 for Room 301.',
      createdAt: '2026-12-26T08:31:00+05:30',
    },
    {
      id: 'log-3', actorName: 'Accounts Desk', actorRole: 'admin',
      action: 'FEE_REMINDERS_BATCH', entityType: 'fee_invoice',
      details: 'Simulated gentle reminders to 18 pending/overdue December invoices.',
      createdAt: '2026-12-22T10:02:00+05:30',
    },
    {
      id: 'log-4', actorName: 'Vishal', actorRole: 'teacher',
      action: 'ATTENDANCE_LOCKED', entityType: 'attendance_session', entityId: `sess-12-sci-${TODAY_ISO}`,
      details: 'Submitted and locked today’s Class 12 Science Physics roster.',
      createdAt: '2026-12-26T09:49:00+05:30',
    },
  ];

  return {
    version: 1,
    session: null,
    darkMode: false,
    batches,
    subjects,
    teachers,
    parents,
    students,
    timetable,
    attendanceSessions,
    attendanceRecords,
    pendingQrScans,
    attendanceCorrections,
    attendanceRules: {
      alertOnFirstAbsence: true,
      alertOnConsecutiveAbsence: true,
      consecutiveThreshold: 2,
      alertOnRepeatedAbsence: true,
      repeatedMonthlyThreshold: 3,
      alertBelow75: true,
      alertBelow65: true,
      autoLockMinutesAfterEnd: 30,
    },
    biometricDevices,
    assignments,
    submissions,
    exams,
    examMarks,
    feeStructures,
    feeInvoices,
    feePayments,
    liveClasses,
    recordedClasses,
    recoveryProgress,
    syllabus,
    studyMaterials,
    announcements,
    notifications,
    notificationTemplates,
    leaveRequests,
    messages,
    calendarEvents,
    auditLogs,
  };
}
