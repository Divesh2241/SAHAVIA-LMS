# B.S. Academy — Intelligent Campus OS

Unified Academy Management System & LMS built for **B.S. Academy, Sector 7, Karnal, Haryana** (Classes 9–12), prepared by **Sahavia**.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. No API keys or backend credentials are required — the app runs in a fully interactive, `localStorage`-persisted **DEMO MODE** seeded with:

- **120 students** across **6 batches** (Classes 9–12, Foundation / Commerce / Science)
- **12 faculty members** (including Ashish Rathi, Vishal, Vidhi, Gourav Sharma)
- **Linked parent accounts** (including Sunita Gupta with 2 linked children: Aarav Gupta & Ananya Gupta)
- Attendance sessions, pending QR scans, correction requests, biometric standby hub
- Assignments & submissions, Examinations & marks, Fee structures/invoices/payments
- Live classes preview, Sample recorded classes with revision quizzes, Syllabus chapters, Study materials, Announcements, Messages, Audit logs

## Role-Based Demo Logins

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| **Admin / Director** | Dr. Vikramjit S. Rana | `admin@bsacademy.edu.in` | `Demo@123` |
| **Teacher** | Ashish Rathi | `ashish.rathi@bsacademy.edu.in` | `Demo@123` |
| **Student** | Aarav Gupta (12-COM #18) | `aarav.gupta@student.bsacademy.edu.in` | `Demo@123` |
| **Parent** | Sunita Gupta (2 wards) | `sunita.gupta@parent.bsacademy.edu.in` | `Demo@123` |

Inside the application, use the **Role Switcher** strip or **Demo Control** drawer in the topbar to switch instantly without logging out, fire one-click events, follow all 6 director walkthrough scenarios, or reset demo data.

## Supabase Backend Readiness

A complete PostgreSQL relational schema with Row Level Security (RLS) policy templates is included at [`supabase/schema.sql`](./supabase/schema.sql). Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to connect live Supabase services; without them the app safely stays in Demo Mode.

## Honest Demo Disclosures

- All student, mark, attendance, and financial entries are synthetic demonstration records.
- WhatsApp, SMS, Email, Push notifications, Live Class meeting rooms, Biometric/RFID hardware terminals, and Fee payments are **simulated** locally in Demo Mode. No real money or external messages are sent.
- AI-assisted insights are deterministic rule-based **suggestions**, never definitive diagnoses.
