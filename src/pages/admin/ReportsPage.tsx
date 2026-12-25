import React from 'react';
import { BarChart3, Download, FileText, Printer } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button, Card, CardContent } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { exportToCsv, formatINR, getInvoiceBalance, getInvoiceNet } from '@/lib/utils';

export const ReportsPage: React.FC = () => {
  const { state, getStudentAttendanceStats } = useApp();

  const reports = [
    {
      title: 'Attendance Compliance Report',
      desc: 'Student-wise total sessions, present, late, absent, leave counts, and attendance percentage.',
      count: `${state.students.length} students`,
      onCsv: () =>
        exportToCsv(
          'bs-academy-attendance-report.csv',
          state.students.map((s) => {
            const st = getStudentAttendanceStats(s.id);
            const b = state.batches.find((x) => x.id === s.batchId);
            return { AdmissionNo: s.admissionNo, Name: s.fullName, Batch: b?.code || '', Total: st.total, Present: st.present, Late: st.late, Absent: st.absent, Percent: `${st.percent}%` };
          })
        ),
    },
    {
      title: 'Fee Collection & Dues Ledger',
      desc: 'Every invoice with net payable, scholarship deductions, paid total, balance due, and reminder count.',
      count: `${state.feeInvoices.length} invoices`,
      onCsv: () =>
        exportToCsv(
          'bs-academy-fee-report.csv',
          state.feeInvoices.map((inv) => {
            const stu = state.students.find((s) => s.id === inv.studentId);
            return { InvoiceNo: inv.invoiceNo, Student: stu?.fullName || '', Period: inv.title, Net: getInvoiceNet(inv), Paid: inv.paidAmount, Balance: getInvoiceBalance(inv), Status: inv.status };
          })
        ),
    },
    {
      title: 'Academic Examination Report',
      desc: 'All published exam marks with percentage calculation and student remarks.',
      count: `${state.examMarks.length} mark records`,
      onCsv: () =>
        exportToCsv(
          'bs-academy-academic-report.csv',
          state.examMarks.map((mk) => {
            const ex = state.exams.find((e) => e.id === mk.examId);
            const stu = state.students.find((s) => s.id === mk.studentId);
            return { Exam: ex?.title || '', Student: stu?.fullName || '', Obtained: mk.marksObtained, Max: ex?.maxMarks || 0, Percent: ex ? `${Math.round((mk.marksObtained / ex.maxMarks) * 100)}%` : '' };
          })
        ),
    },
    {
      title: 'Faculty Workload & Performance',
      desc: 'Department, qualification, assigned batches, monthly workload hours, and rating summary.',
      count: `${state.teachers.length} faculty`,
      onCsv: () =>
        exportToCsv(
          'bs-academy-teacher-report.csv',
          state.teachers.map((t) => ({ Code: t.employeeCode, Name: t.fullName, Department: t.department, Qualification: t.qualification, ExperienceYrs: t.experienceYears, WorkloadHrs: t.monthlyWorkloadHours, Rating: t.performanceRating }))
        ),
    },
    {
      title: 'Comprehensive Student Performance',
      desc: 'Combined attendance, scholarship, average exam score, and pending fee snapshot per student.',
      count: `${state.students.length} profiles`,
      onCsv: () =>
        exportToCsv(
          'bs-academy-student-performance.csv',
          state.students.map((s) => {
            const att = getStudentAttendanceStats(s.id);
            const marks = state.examMarks.filter((m) => m.studentId === s.id);
            const avg = marks.length
              ? Math.round(marks.reduce((a, m) => {
                  const ex = state.exams.find((e) => e.id === m.examId);
                  return a + (ex ? (m.marksObtained / ex.maxMarks) * 100 : 0);
                }, 0) / marks.length)
              : 0;
            const due = state.feeInvoices.filter((i) => i.studentId === s.id).reduce((a, i) => a + getInvoiceBalance(i), 0);
            return { AdmissionNo: s.admissionNo, Name: s.fullName, Class: s.classLevel, AttendancePct: `${att.percent}%`, AvgExamPct: `${avg}%`, PendingFee: formatINR(due) };
          })
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Analytics · Data Exports"
        title="Reports & Printable Exports"
        description="One-click CSV downloads and print-ready PDF views generated directly from live campus records."
        actions={
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print Executive Summary (PDF)
          </Button>
        }
      />

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {reports.map((r) => (
          <Card key={r.title}>
            <CardContent className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="h-9 w-9 rounded-md bg-navy-50 dark:bg-gold/15 flex items-center justify-center text-navy dark:text-gold">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{r.count}</span>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">{r.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{r.desc}</p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button size="sm" onClick={r.onCsv}><Download className="h-3.5 w-3.5" /> Download CSV</Button>
                <Button variant="outline" size="sm" onClick={() => window.print()}><FileText className="h-3.5 w-3.5" /> PDF</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
