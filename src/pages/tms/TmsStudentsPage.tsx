import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_TODAY } from '@/data/tmsSeed';
import { formatINR } from '@/lib/utils';

export const TmsStudentsPage: React.FC = () => {
  const { state, addStudent } = useTms();
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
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

  const PAGE_SIZE = 25;
  const visibleRows = useMemo(() => {
    if (showAll) return filtered;
    const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
    return filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  }, [filtered, page, showAll]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Classes 11 & 12 · Tuition Roster"
        title={`Students (${state.students.length})`}
        description="Complete roster with parent contact, today's arrival time, and fee status."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add Student
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9 bg-surface" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search student, parent, or roll no..." />
        </div>
        <Select className="sm:w-56 bg-surface" value={batchFilter} onChange={(e) => { setBatchFilter(e.target.value); setPage(1); }}>
          <option value="all">All Batches ({state.students.length})</option>
          {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
        </Select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-border bg-surface-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="py-3.5 px-6">Student</th>
                <th className="py-3.5 px-4">Batch</th>
                <th className="py-3.5 px-4">Parent Contact</th>
                <th className="py-3.5 px-4">Today</th>
                <th className="py-3.5 px-6 text-right">Fee Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleRows.map((s) => {
                const batch = state.batches.find((b) => b.id === s.batchId);
                const att = state.attendance.find((a) => a.studentId === s.id && a.date === TMS_TODAY);
                return (
                  <tr key={s.id} className="hover:bg-surface-muted/35">
                    <td className="py-4 px-6">
                      <div className="font-medium text-foreground">
                        <span className="text-muted-foreground mr-2 tabular-nums text-[12px]">{String(s.rollNo).padStart(2, '0')}</span>
                        {s.fullName}
                      </div>
                      <div className="text-[11.5px] text-muted-foreground tabular-nums">{s.admissionNo}</div>
                    </td>
                    <td className="py-4 px-4"><Badge tone="navy">{batch?.code}</Badge></td>
                    <td className="py-4 px-4">
                      <div className="font-medium text-foreground">{s.parentName}</div>
                      <div className="text-[12px] text-muted-foreground tabular-nums">{s.parentPhone}</div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge tone={att?.status === 'absent' ? 'danger' : att?.status === 'late' ? 'warning' : 'success'}>
                        {att ? `${att.status.charAt(0).toUpperCase() + att.status.slice(1)}${att.arrivalTime ? ` · ${att.arrivalTime}` : ''}` : 'Not marked'}
                      </Badge>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Badge tone={s.feeStatus === 'paid' ? 'success' : s.feeStatus === 'overdue' ? 'danger' : s.feeStatus === 'partial' ? 'warning' : 'info'}>
                        {s.feeStatus === 'paid' ? 'Paid' : `Due ${formatINR(s.monthlyFee - s.feePaid)}`}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          total={filtered.length}
          page={page}
          pageSize={PAGE_SIZE}
          showAll={showAll}
          onPageChange={setPage}
          onToggleShowAll={() => setShowAll((v) => !v)}
        />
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
        <div className="grid sm:grid-cols-2 gap-3.5">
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
