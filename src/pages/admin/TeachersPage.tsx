import React, { useState } from 'react';
import { Award, Mail, Phone, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, Input, Label, Modal, ProgressBar, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { getInitials } from '@/lib/utils';

export const TeachersPage: React.FC = () => {
  const { state, addTeacher } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [open, setOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 98120 ');
  const [department, setDepartment] = useState('Commerce');
  const [qualification, setQualification] = useState('M.Com, B.Ed');
  const [experienceYears, setExperienceYears] = useState(5);
  const [monthlyWorkloadHours, setMonthlyWorkloadHours] = useState(72);

  const departments = Array.from(new Set(state.teachers.map((t) => t.department)));
  const filtered = state.teachers.filter((t) => {
    if (deptFilter !== 'all' && t.department !== deptFilter) return false;
    const q = search.trim().toLowerCase();
    return !q || t.fullName.toLowerCase().includes(q) || t.department.toLowerCase().includes(q) || t.qualification.toLowerCase().includes(q);
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    addTeacher({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department,
      qualification,
      experienceYears: Number(experienceYears) || 4,
      monthlyWorkloadHours: Number(monthlyWorkloadHours) || 64,
      subjectIds: [],
      batchIds: [],
    });
    setFullName('');
    setEmail('');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration · Faculty"
        title="Teacher Management"
        description={`${state.teachers.length} faculty members across Commerce, Science, Mathematics, Languages, Humanities & Computing.`}
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Faculty
          </Button>
        }
      />

      <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search teacher name, department, qualification..." />
        </div>
        <Select className="sm:w-48" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          <option value="all">All Departments</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
      </Card>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((t) => {
          const subs = t.subjectIds.map((id) => state.subjects.find((s) => s.id === id)?.name).filter(Boolean);
          const batchCodes = t.batchIds.map((id) => state.batches.find((b) => b.id === id)?.code).filter(Boolean);
          const weeklySlots = state.timetable.filter((s) => s.teacherId === t.id).length;
          return (
            <Card key={t.id} className="hover:border-navy/30 transition-colors">
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-11 w-11 rounded-full bg-navy text-white dark:bg-gold dark:text-navy-950 flex items-center justify-center font-semibold text-sm shrink-0">
                    {getInitials(t.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm text-foreground truncate">{t.fullName}</h3>
                      <Badge tone="gold" className="shrink-0">
                        <Award className="h-3 w-3" /> {t.performanceRating.toFixed(1)}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-burgundy font-medium">{t.department} · {t.employeeCode}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{t.qualification} ({t.experienceYears} yrs)</div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="text-muted-foreground flex items-center gap-1.5 truncate"><Mail className="h-3 w-3 shrink-0" /> {t.email}</div>
                  <div className="text-muted-foreground flex items-center gap-1.5"><Phone className="h-3 w-3 shrink-0" /> {t.phone}</div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {subs.length > 0 ? Array.from(new Set(subs)).map((s) => <Badge key={s} tone="navy">{s}</Badge>) : <Badge tone="neutral">Subjects unassigned</Badge>}
                </div>

                <div className="flex flex-wrap gap-1">
                  {batchCodes.map((bc) => <Badge key={bc} tone="neutral">Batch {bc}</Badge>)}
                  <Badge tone="info">{weeklySlots} lectures/wk</Badge>
                </div>

                <div className="pt-1 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Monthly Workload</span>
                    <span className="font-medium tabular-nums">{t.monthlyWorkloadHours} / 100 hrs</span>
                  </div>
                  <ProgressBar value={t.monthlyWorkloadHours} tone={t.monthlyWorkloadHours > 85 ? 'burgundy' : 'navy'} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Faculty Member"
        subtitle="Create a new teacher profile in B.S. Academy directory"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Save Teacher</Button>
          </>
        }
      >
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3.5">
          <div><Label>Full Name *</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Dr. Ritu Kapoor" /></div>
          <div><Label>Email *</Label><Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ritu@bsacademy.edu.in" /></div>
          <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div>
            <Label>Department</Label>
            <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
              {['Commerce', 'Science', 'Mathematics', 'Languages', 'Humanities', 'Computing'].map((d) => <option key={d}>{d}</option>)}
            </Select>
          </div>
          <div><Label>Qualification</Label><Input value={qualification} onChange={(e) => setQualification(e.target.value)} /></div>
          <div><Label>Experience (years)</Label><Input type="number" min={0} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} /></div>
          <div><Label>Target Monthly Hours</Label><Input type="number" min={20} max={120} value={monthlyWorkloadHours} onChange={(e) => setMonthlyWorkloadHours(Number(e.target.value))} /></div>
        </form>
      </Modal>
    </div>
  );
};
