import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_TODAY } from '@/data/tmsSeed';
import { formatINR } from '@/lib/utils';

export const TmsStudentsPage: React.FC = () => {
  const { state, addStudent } = useTms();
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [open, setOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [batchId, setBatchId] = useState('batch-12-com');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('+91 98130 ');
  const [monthlyFee, setMonthlyFee] = useState(3500);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      if (batchFilter !== 'all' && s.batchId !== batchFilter) return false;
      return !q || s.fullName.toLowerCase().includes(q) || s.parentName.toLowerCase().includes(q) || String(s.rollNo).includes(q);
    });
  }, [state.students, search, batchFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Classes 11 & 12 · Tuition Roster"
        title={`Students (${state.students.length})`}
        description="Clean single-table roster with parent phone, today's arrival time, and dedicated Fees Aayi column."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Student
          </Button>
        }
      />

      <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student, parent, or roll no..." />
        </div>
        <Select className="sm:w-52" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
          <option value="all">All Batches (100)</option>
          {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
        </Select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-surface-muted/80 border-b border-border text-left text-[11px] font-semibold uppercase text-muted-foreground">
                <th className="py-3 px-4">Roll / Name</th>
                <th className="py-3 px-3">Batch</th>
                <th className="py-3 px-3">Parent &amp; Phone</th>
                <th className="py-3 px-3">Today Status / Time</th>
                <th className="py-3 px-4">Fees Aayi?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((s) => {
                const batch = state.batches.find((b) => b.id === s.batchId);
                const att = state.attendance.find((a) => a.studentId === s.id && a.date === TMS_TODAY);
                return (
                  <tr key={s.id} className="hover:bg-surface-muted/40">
                    <td className="py-2.5 px-4">
                      <div className="font-semibold">
                        <span className="font-mono text-muted-foreground mr-1.5">#{String(s.rollNo).padStart(2, '0')}</span>
                        {s.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-muted-foreground">{s.admissionNo}</div>
                    </td>
                    <td className="py-2.5 px-3"><Badge tone="navy">{batch?.code}</Badge></td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium">{s.parentName}</div>
                      <div className="text-[11px] text-muted-foreground">{s.parentPhone}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge tone={att?.status === 'absent' ? 'danger' : att?.status === 'late' ? 'warning' : 'success'}>
                        {att ? `${att.status}${att.arrivalTime ? ` · ${att.arrivalTime}` : ''}` : 'Not marked'}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4">
                      <Badge tone={s.feeStatus === 'paid' ? 'success' : s.feeStatus === 'overdue' ? 'danger' : s.feeStatus === 'partial' ? 'warning' : 'info'}>
                        {s.feeStatus === 'paid' ? '✓ Fees Aayi' : `${s.feeStatus} · ${formatINR(s.monthlyFee - s.feePaid)}`}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Tuition Student"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!fullName.trim() || !parentName.trim()) return;
              addStudent({ fullName, batchId, parentName, parentPhone, monthlyFee: Number(monthlyFee) || 3500 });
              setFullName('');
              setParentName('');
              setOpen(false);
            }}>Add Student</Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Label>Student Full Name *</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Kabir Sharma" /></div>
          <div>
            <Label>Batch (11–12)</Label>
            <Select value={batchId} onChange={(e) => {
              setBatchId(e.target.value);
              const b = state.batches.find((x) => x.id === e.target.value);
              if (b) setMonthlyFee(b.monthlyFee);
            }}>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div><Label>Monthly Fee (INR)</Label><Input type="number" value={monthlyFee} onChange={(e) => setMonthlyFee(Number(e.target.value))} /></div>
          <div><Label>Parent Name *</Label><Input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="e.g. Ramesh Sharma" /></div>
          <div><Label>Parent Phone *</Label><Input value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
