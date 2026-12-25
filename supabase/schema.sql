-- =============================================================================
-- B.S. ACADEMY — INTELLIGENT CAMPUS OS (Sector 7, Karnal)
-- Production PostgreSQL / Supabase Relational Schema with RLS Policies
-- Powered by Sahavia
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Roles enum
CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student', 'parent');
CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late', 'leave');
CREATE TYPE attendance_method AS ENUM ('manual', 'qr', 'biometric', 'rfid');
CREATE TYPE fee_status AS ENUM ('paid', 'partial', 'pending', 'overdue');
CREATE TYPE submission_status AS ENUM ('pending', 'submitted', 'late', 'evaluated', 'returned');
CREATE TYPE notification_channel AS ENUM ('in_app', 'email', 'whatsapp', 'sms', 'push');

-- Core Profiles (linked to auth.users in Supabase)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role user_role NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_initials TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Batches
CREATE TABLE batches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  class_level SMALLINT NOT NULL CHECK (class_level BETWEEN 9 AND 12),
  stream TEXT NOT NULL, -- 'Foundation', 'Science', 'Commerce', 'Humanities'
  room TEXT NOT NULL,
  schedule_summary TEXT NOT NULL,
  capacity INT NOT NULL DEFAULT 30,
  academic_year TEXT NOT NULL DEFAULT '2026-27',
  class_teacher_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subjects
CREATE TABLE subjects (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  class_level SMALLINT NOT NULL,
  stream TEXT NOT NULL,
  department TEXT NOT NULL,
  weekly_lectures SMALLINT DEFAULT 4
);

-- Teachers
CREATE TABLE teachers (
  id TEXT PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id),
  employee_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  department TEXT NOT NULL,
  qualification TEXT NOT NULL,
  experience_years INT NOT NULL DEFAULT 5,
  subject_ids TEXT[] DEFAULT '{}',
  batch_ids TEXT[] DEFAULT '{}',
  monthly_workload_hours INT DEFAULT 72,
  performance_rating NUMERIC(3,1) DEFAULT 4.7,
  is_active BOOLEAN DEFAULT TRUE,
  joined_on DATE DEFAULT CURRENT_DATE
);

-- Parents
CREATE TABLE parents (
  id TEXT PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  occupation TEXT,
  address TEXT,
  preferred_channel notification_channel DEFAULT 'whatsapp',
  dnd_enabled BOOLEAN DEFAULT FALSE
);

-- Students
CREATE TABLE students (
  id TEXT PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id),
  admission_no TEXT UNIQUE NOT NULL,
  roll_no INT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  gender TEXT CHECK (gender IN ('M', 'F', 'O')),
  dob DATE,
  class_level SMALLINT NOT NULL CHECK (class_level BETWEEN 9 AND 12),
  batch_id TEXT NOT NULL REFERENCES batches(id),
  parent_id TEXT NOT NULL REFERENCES parents(id),
  subject_ids TEXT[] DEFAULT '{}',
  blood_group TEXT,
  address TEXT,
  joined_on DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT TRUE
);

-- Student Documents
CREATE TABLE student_documents (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  file_url TEXT,
  verified BOOLEAN DEFAULT TRUE,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Timetable Slots
CREATE TABLE timetable_slots (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 6),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL,
  topic_hint TEXT,
  is_live_enabled BOOLEAN DEFAULT FALSE,
  meeting_provider TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attendance Sessions & Records
CREATE TABLE attendance_sessions (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  slot_id TEXT REFERENCES timetable_slots(id),
  session_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL,
  is_locked BOOLEAN DEFAULT FALSE,
  locked_at TIMESTAMPTZ,
  qr_token TEXT,
  qr_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE attendance_records (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  record_date DATE NOT NULL,
  status attendance_status NOT NULL,
  method attendance_method DEFAULT 'manual',
  remark TEXT,
  marked_by TEXT NOT NULL,
  verified BOOLEAN DEFAULT TRUE,
  marked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, student_id)
);

CREATE TABLE attendance_corrections (
  id TEXT PRIMARY KEY,
  record_id TEXT NOT NULL REFERENCES attendance_records(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id),
  requested_by TEXT NOT NULL,
  previous_status attendance_status NOT NULL,
  requested_status attendance_status NOT NULL,
  reason TEXT NOT NULL,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  reviewed_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assignments & Submissions
CREATE TABLE assignments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  target_type TEXT CHECK (target_type IN ('batch', 'selected', 'individual')) DEFAULT 'batch',
  target_student_ids TEXT[] DEFAULT '{}',
  due_date DATE NOT NULL,
  max_marks INT NOT NULL DEFAULT 20,
  attachment_name TEXT,
  attachment_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE assignment_submissions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  status submission_status NOT NULL DEFAULT 'pending',
  answer_text TEXT,
  file_name TEXT,
  submitted_at TIMESTAMPTZ,
  marks_obtained NUMERIC(5,2),
  feedback TEXT,
  evaluated_at TIMESTAMPTZ,
  UNIQUE(assignment_id, student_id)
);

-- Examinations & Marks
CREATE TABLE exams (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  exam_type TEXT NOT NULL,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  exam_date DATE NOT NULL,
  max_marks INT NOT NULL DEFAULT 100,
  passing_marks INT NOT NULL DEFAULT 33,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE exam_marks (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  marks_obtained NUMERIC(5,2) NOT NULL,
  teacher_remark TEXT,
  entered_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(exam_id, student_id)
);

-- Fees & Payments
CREATE TABLE fee_invoices (
  id TEXT PRIMARY KEY,
  invoice_no TEXT UNIQUE NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id),
  batch_id TEXT NOT NULL REFERENCES batches(id),
  title TEXT NOT NULL,
  plan_type TEXT CHECK (plan_type IN ('monthly', 'quarterly', 'annual', 'custom')) DEFAULT 'monthly',
  amount NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0,
  scholarship NUMERIC(10,2) DEFAULT 0,
  late_fee NUMERIC(10,2) DEFAULT 0,
  paid_amount NUMERIC(10,2) DEFAULT 0,
  due_date DATE NOT NULL,
  status fee_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE fee_payments (
  id TEXT PRIMARY KEY,
  receipt_no TEXT UNIQUE NOT NULL,
  invoice_id TEXT NOT NULL REFERENCES fee_invoices(id),
  student_id TEXT NOT NULL REFERENCES students(id),
  amount NUMERIC(10,2) NOT NULL,
  payment_mode TEXT NOT NULL,
  transaction_ref TEXT NOT NULL,
  is_demo BOOLEAN DEFAULT TRUE,
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- Live & Recorded Classes
CREATE TABLE live_classes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  scheduled_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'Google Meet',
  meeting_url TEXT NOT NULL,
  status TEXT CHECK (status IN ('upcoming', 'live', 'ended')) DEFAULT 'upcoming'
);

CREATE TABLE recorded_classes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  chapter_title TEXT NOT NULL,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  duration_minutes INT NOT NULL,
  recorded_date DATE NOT NULL,
  description TEXT,
  notes_file TEXT,
  is_sample BOOLEAN DEFAULT TRUE
);

CREATE TABLE recovery_progress (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id),
  recording_id TEXT NOT NULL REFERENCES recorded_classes(id),
  watch_percent INT DEFAULT 0 CHECK (watch_percent BETWEEN 0 AND 100),
  quiz_score INT,
  quiz_completed BOOLEAN DEFAULT FALSE,
  completed BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, recording_id)
);

-- Notifications & Audit Logs
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  recipient_role user_role NOT NULL,
  recipient_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL,
  channel notification_channel DEFAULT 'in_app',
  delivery_status TEXT CHECK (delivery_status IN ('delivered', 'simulated', 'queued', 'failed')) DEFAULT 'simulated',
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  actor_name TEXT NOT NULL,
  actor_role user_role NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (enable in production Supabase deployment)
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Example RLS policies enforcing zero cross-student leakage:
-- CREATE POLICY "students_own_marks" ON exam_marks FOR SELECT
--   USING (student_id IN (SELECT id FROM students WHERE profile_id = auth.uid()));
-- CREATE POLICY "parents_linked_children_only" ON students FOR SELECT
--   USING (parent_id IN (SELECT id FROM parents WHERE profile_id = auth.uid()));
