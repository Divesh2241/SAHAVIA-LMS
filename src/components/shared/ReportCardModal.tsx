import React from 'react';
import { Printer } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { computeGrade, formatDateShort } from '@/lib/utils';

export const ReportCardModal: React.FC<{
  open: boolean;
  onClose: () => void;
  studentId: string;
}> = ({ open, onClose, studentId }) => {
  const { state, getStudentAttendanceStats } = useApp();
  const student = state.students.find((s) => s.id === studentId);
  if (!student) return null;

  const batch = state.batches.find((b) => b.id === student.batchId);
  const parent = state.parents.find((p) => p.id === student.parentId);
  const att = getStudentAttendanceStats(studentId);

  const publishedExams = state.exams.filter((e) => e.isPublished && e.batchId === student.batchId);
  const rows = publishedExams.map((ex) => {
    const mk = state.examMarks.find((m) => m.examId === ex.id && m.studentId === studentId);
    const sub = state.subjects.find((s) => s.id === ex.subjectId);
    const batchMarks = state.examMarks.filter((m) => m.examId === ex.id);
    const avg = batchMarks.length
      ? Math.round(batchMarks.reduce((a, b) => a + b.marksObtained, 0) / batchMarks.length)
      : 0;
    const obtained = mk?.marksObtained ?? 0;
    const pct = ex.maxMarks ? Math.round((obtained / ex.maxMarks) * 100) : 0;
    const grade = computeGrade(pct);
    return { ex, sub, obtained, pct, avg, grade, remark: mk?.teacherRemark || '—', hasMark: Boolean(mk) };
  }).filter((r) => r.hasMark);

  const totalObt = rows.reduce((a, b) => a + b.obtained, 0);
  const totalMax = rows.reduce((a, b) => a + b.ex.maxMarks, 0);
  const overallPct = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : 0;
  const overallGrade = computeGrade(overallPct);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Academic Report Card"
      subtitle={`${student.fullName} · ${student.admissionNo} · Confidential`}
      maxWidth="max-w-3xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        </>
      }
    >
      <div className="border border-border rounded-lg p-6 bg-white text-slate-900 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-navy pb-4">
          <div className="flex items-center gap-3">
            <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-14 w-14 rounded-full border border-slate-200" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-navy">B.S. Academy, Karnal</h2>
              <p className="text-xs text-slate-600">Sector 7, Karnal, Haryana · Academic Year 2026–27</p>
              <p className="text-[11px] font-medium text-burgundy uppercase tracking-wider mt-0.5">
                Official Progress Report · Demo Preview
              </p>
            </div>
          </div>
          <Badge tone="danger">DEMO DATA</Badge>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 rounded-md p-3.5 border border-slate-200">
          <div><div className="text-slate-500">Student Name</div><div className="font-semibold">{student.fullName}</div></div>
          <div><div className="text-slate-500">Batch & Roll</div><div className="font-semibold">{batch?.name} · #{student.rollNo}</div></div>
          <div><div className="text-slate-500">Parent / Guardian</div><div className="font-semibold">{parent?.fullName || '—'}</div></div>
          <div><div className="text-slate-500">Attendance</div><div className="font-semibold">{att.percent}% ({att.present + att.late}/{att.total})</div></div>
        </div>

        {/* Marks Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-navy text-white text-left">
                <th className="py-2 px-3 rounded-tl">Subject / Examination</th>
                <th className="py-2 px-3">Date</th>
                <th className="py-2 px-3 text-right">Marks</th>
                <th className="py-2 px-3 text-right">Batch Avg</th>
                <th className="py-2 px-3 text-right">%</th>
                <th className="py-2 px-3 text-center">Grade</th>
                <th className="py-2 px-3 rounded-tr">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((r) => (
                <tr key={r.ex.id}>
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-slate-900">{r.sub?.name}</div>
                    <div className="text-[11px] text-slate-500">{r.ex.title}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{formatDateShort(r.ex.examDate)}</td>
                  <td className="py-2.5 px-3 text-right font-semibold tabular-nums">{r.obtained} / {r.ex.maxMarks}</td>
                  <td className="py-2.5 px-3 text-right text-slate-600 tabular-nums">{r.avg}</td>
                  <td className="py-2.5 px-3 text-right font-semibold tabular-nums">{r.pct}%</td>
                  <td className="py-2.5 px-3 text-center font-semibold text-navy">{r.grade.grade}</td>
                  <td className="py-2.5 px-3">
                    <span className={r.grade.passed ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                      {r.grade.passed ? 'Pass' : 'Needs Help'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-amber-50 border-t-2 border-amber-400 font-semibold">
                <td className="py-2.5 px-3" colSpan={2}>Aggregate Performance</td>
                <td className="py-2.5 px-3 text-right tabular-nums">{totalObt} / {totalMax}</td>
                <td className="py-2.5 px-3 text-right">—</td>
                <td className="py-2.5 px-3 text-right tabular-nums">{overallPct}%</td>
                <td className="py-2.5 px-3 text-center text-navy">{overallGrade.grade}</td>
                <td className="py-2.5 px-3 text-emerald-800">{overallGrade.label}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Remarks */}
        {rows.length > 0 && (
          <div className="space-y-1.5 text-xs">
            <div className="font-semibold text-navy">Faculty Remarks</div>
            {rows.slice(0, 3).map((r) => (
              <p key={r.ex.id} className="text-slate-600">
                <strong className="text-slate-800">{r.sub?.name}:</strong> {r.remark}
              </p>
            ))}
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-3 gap-6 pt-8 text-center text-[11px] text-slate-600">
          <div className="border-t border-slate-300 pt-1.5">Class Teacher</div>
          <div className="border-t border-slate-300 pt-1.5">Parent Signature</div>
          <div className="border-t border-slate-300 pt-1.5">Director, B.S. Academy</div>
        </div>
      </div>
    </Modal>
  );
};
