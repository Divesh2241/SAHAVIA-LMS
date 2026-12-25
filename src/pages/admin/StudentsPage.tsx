import React, { useMemo, useState } from 'react';
import {
  Download,
  FileText,
  IdCard,
  Plus,
  Search,
  UserCheck,
  UserX,
  Eye,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { FeeBadge } from '@/components/shared/StatusBadge';
import { ReportCardModal } from '@/components/shared/ReportCardModal';
import { DigitalIdModal } from '@/components/shared/DigitalIdModal';
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Modal,
  Select,
} from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { exportToCsv, formatDateShort, formatINR, getInvoiceBalance } from '@/lib/utils';
import { Student } from '@/types/domain';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const studentSchema = z.object({
  fullName: z.string().min(2, 'Full name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Phone number required'),
  gender: z.enum(['M', 'F']),
  dob: z.string().min(4, 'DOB required'),
  batchId: z.string().min(1, 'Select batch'),
  parentName: z.string().min(2, 'Parent name required'),
  parentPhone: z.string().min(10, 'Parent phone required'),
  address: z.string().min(4, 'Address required'),
  scholarshipPercent: z.coerce.number().min(0).max(100),
});

type StudentFormValues = z.infer<typeof studentSchema>;

export const StudentsPage: React.FC = () => {
  const { state, addStudent, toggleStudentActive, getStudentAttendanceStats } = useApp();
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [cardId, setCardId] = useState<string | null>(null);

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '+91 98120 ',
      gender: 'M',
      dob: '2009-05-14',
      batchId: 'batch-12-com',
      parentName: '',
      parentPhone: '+91 98130 ',
      address: 'Sector 7, Karnal',
      scholarshipPercent: 0,
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      if (batchFilter !== 'all' && s.batchId !== batchFilter) return false;
      if (statusFilter === 'active' && !s.isActive) return false;
      if (statusFilter === 'inactive' && s.isActive) return false;
      if (!q) return true;
      const parent = state.parents.find((p) => p.id === s.parentId);
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        String(s.rollNo).includes(q) ||
        (parent?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [state.students, state.parents, search, batchFilter, statusFilter]);

  const handleExport = () => {
    exportToCsv(
      'bs-academy-students.csv',
      filtered.map((s) => {
        const b = state.batches.find((x) => x.id === s.batchId);
        const p = state.parents.find((x) => x.id === s.parentId);
        const att = getStudentAttendanceStats(s.id);
        return {
          AdmissionNo: s.admissionNo,
          RollNo: s.rollNo,
          Name: s.fullName,
          Batch: b?.name || '',
          Class: s.classLevel,
          Parent: p?.fullName || '',
          ParentPhone: p?.phone || '',
          AttendancePct: `${att.percent}%`,
          ScholarshipPct: `${s.scholarshipPercent}%`,
          Status: s.isActive ? 'Active' : 'Inactive',
        };
      })
    );
  };

  const onSubmit = form.handleSubmit((vals) => {
    addStudent(vals);
    form.reset();
    setAddOpen(false);
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration · Enrollment"
        title="Student Directory"
        description={`Managing ${state.students.length} enrolled students across Classes 9–12 with parent linkage, documents, and attendance history.`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Student
            </Button>
          </>
        }
      />

      {/* Filter Bar */}
      <Card className="p-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
            <Input
              className="pl-9"
              placeholder="Search by name, admission no, roll no, or parent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select className="sm:w-52" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
            <option value="all">All Batches ({state.batches.length})</option>
            {state.batches.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
            ))}
          </Select>
          <Select className="sm:w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
      </Card>

      {/* Students Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Adm No / Roll</th>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Parent Contact</th>
                <th className="py-3 px-4 text-right">Attendance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {filtered.slice(0, 60).map((stu) => {
                const batch = state.batches.find((b) => b.id === stu.batchId);
                const parent = state.parents.find((p) => p.id === stu.parentId);
                const att = getStudentAttendanceStats(stu.id);
                return (
                  <tr key={stu.id} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{stu.fullName}</div>
                      <div className="text-[11px] text-muted-foreground truncate max-w-[200px]">{stu.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      <div>{stu.admissionNo}</div>
                      <div className="text-muted-foreground">Roll #{stu.rollNo}</div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge tone="navy">{batch?.code || `CL-${stu.classLevel}`}</Badge>
                      {stu.scholarshipPercent > 0 && (
                        <Badge tone="gold" className="ml-1">{stu.scholarshipPercent}% Schol</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-foreground">{parent?.fullName || '—'}</div>
                      <div className="text-[11px] text-muted-foreground">{parent?.phone}</div>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      <Badge tone={att.percent >= 85 ? 'success' : att.percent >= 75 ? 'warning' : 'danger'}>
                        {att.percent}%
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge tone={stu.isActive ? 'success' : 'neutral'}>
                        {stu.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(stu)} title="View profile">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setCardId(stu.id)} title="Digital ID">
                          <IdCard className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleStudentActive(stu.id)}
                          title={stu.isActive ? 'Deactivate' : 'Reactivate'}
                        >
                          {stu.isActive ? (
                            <UserX className="h-3.5 w-3.5 text-red-600" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border bg-surface-muted/30 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Showing {Math.min(60, filtered.length)} of {filtered.length} matching students (use search/filter to narrow).</span>
          <span>Total campus strength: {state.students.length}</span>
        </div>
      </Card>

      {/* Add Student Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Enroll New Student"
        subtitle="Creates student profile, parent linkage & initial tuition fee invoice"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={onSubmit}>Complete Enrollment</Button>
          </>
        }
      >
        <form onSubmit={onSubmit} className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <Label>Student Full Name *</Label>
            <Input {...form.register('fullName')} placeholder="e.g. Rohan Verma" />
            {form.formState.errors.fullName && <p className="text-[11px] text-red-600 mt-1">{form.formState.errors.fullName.message}</p>}
          </div>
          <div>
            <Label>Email *</Label>
            <Input {...form.register('email')} placeholder="rohan@student.bsacademy.edu.in" />
            {form.formState.errors.email && <p className="text-[11px] text-red-600 mt-1">{form.formState.errors.email.message}</p>}
          </div>
          <div>
            <Label>Student Phone *</Label>
            <Input {...form.register('phone')} />
          </div>
          <div>
            <Label>Assign Batch *</Label>
            <Select {...form.register('batchId')}>
              {state.batches.map((b) => (
                <option key={b.id} value={b.id}>{b.name} — {b.room}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Gender</Label>
            <Select {...form.register('gender')}>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </Select>
          </div>
          <div>
            <Label>Date of Birth</Label>
            <Input type="date" {...form.register('dob')} />
          </div>
          <div>
            <Label>Parent / Guardian Name *</Label>
            <Input {...form.register('parentName')} placeholder="e.g. Rajesh Verma" />
            {form.formState.errors.parentName && <p className="text-[11px] text-red-600 mt-1">{form.formState.errors.parentName.message}</p>}
          </div>
          <div>
            <Label>Parent Phone *</Label>
            <Input {...form.register('parentPhone')} />
          </div>
          <div>
            <Label>Karnal Address</Label>
            <Input {...form.register('address')} />
          </div>
          <div>
            <Label>Scholarship % (0–100)</Label>
            <Input type="number" min={0} max={100} {...form.register('scholarshipPercent')} />
          </div>
        </form>
      </Modal>

      {/* Student Profile Modal */}
      {selectedStudent && (() => {
        const s = state.students.find((x) => x.id === selectedStudent.id) || selectedStudent;
        const b = state.batches.find((x) => x.id === s.batchId);
        const p = state.parents.find((x) => x.id === s.parentId);
        const att = getStudentAttendanceStats(s.id);
        const invs = state.feeInvoices.filter((i) => i.studentId === s.id);
        return (
          <Modal
            open
            onClose={() => setSelectedStudent(null)}
            title={s.fullName}
            subtitle={`${s.admissionNo} · ${b?.name} · Roll No #${s.rollNo}`}
            maxWidth="max-w-2xl"
            footer={
              <>
                <Button variant="outline" onClick={() => { setCardId(s.id); }}>
                  <IdCard className="h-3.5 w-3.5" /> Digital ID
                </Button>
                <Button variant="gold" onClick={() => { setReportId(s.id); }}>
                  <FileText className="h-3.5 w-3.5" /> Report Card
                </Button>
                <Button variant="outline" onClick={() => setSelectedStudent(null)}>Close</Button>
              </>
            }
          >
            <div className="space-y-5 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface-muted/50 border border-border rounded-lg p-3.5">
                <div><span className="text-muted-foreground block">Attendance</span><strong className="text-base tabular-nums">{att.percent}%</strong></div>
                <div><span className="text-muted-foreground block">Present / Late</span><strong className="text-base tabular-nums">{att.present + att.late}/{att.total}</strong></div>
                <div><span className="text-muted-foreground block">Scholarship</span><strong className="text-base tabular-nums">{s.scholarshipPercent}%</strong></div>
                <div><span className="text-muted-foreground block">Blood Group</span><strong className="text-base">{s.bloodGroup}</strong></div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="border border-border rounded-md p-3.5 space-y-1.5">
                  <div className="font-semibold text-navy dark:text-gold">Parent / Guardian Details</div>
                  <div>Name: <strong>{p?.fullName}</strong></div>
                  <div>Phone: {p?.phone}</div>
                  <div>Occupation: {p?.occupation}</div>
                  <div>Channel: <Badge tone="navy">{p?.preferredChannel.toUpperCase()}</Badge></div>
                  <div>Address: {s.address}</div>
                </div>
                <div className="border border-border rounded-md p-3.5 space-y-1.5">
                  <div className="font-semibold text-navy dark:text-gold">Verified Documents</div>
                  {s.documents.map((d) => (
                    <div key={d.id} className="flex items-center justify-between">
                      <span>{d.title}</span>
                      <Badge tone="success">{d.docType}</Badge>
                    </div>
                  ))}
                  <div className="text-[11px] text-muted-foreground pt-1">Joined: {formatDateShort(s.joinedOn)}</div>
                </div>
              </div>

              <div>
                <div className="font-semibold text-navy dark:text-gold mb-2">Fee Invoices</div>
                <div className="border border-border rounded-md divide-y divide-border">
                  {invs.map((inv) => (
                    <div key={inv.id} className="p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-medium">{inv.title}</div>
                        <div className="text-[11px] text-muted-foreground">{inv.invoiceNo} · Due {formatDateShort(inv.dueDate)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums font-semibold">{formatINR(getInvoiceBalance(inv))} due</span>
                        <FeeBadge status={inv.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Modal>
        );
      })()}

      <ReportCardModal open={Boolean(reportId)} onClose={() => setReportId(null)} studentId={reportId || ''} />
      <DigitalIdModal open={Boolean(cardId)} onClose={() => setCardId(null)} studentId={cardId || ''} />
    </div>
  );
};
