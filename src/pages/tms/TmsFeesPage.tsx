import React, { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, Copy, Printer, Receipt, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TmsStudent } from '@/data/tmsSeed';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export const TmsFeesPage: React.FC = () => {
  const { state, recordFeePayment, sendFeeReminder } = useTms();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');

  const [payStu, setPayStu] = useState<TmsStudent | null>(null);
  const [payAmt, setPayAmt] = useState('');
  const [payMode, setPayMode] = useState<'UPI (Demo)' | 'Cash' | 'Cheque'>('Cash');
  const [receiptStu, setReceiptStu] = useState<TmsStudent | null>(null);
  const [reminderPreview, setReminderPreview] = useState<string | null>(null);

  const isParent = state.activeRole === 'parent';
  const canCollect = state.activeRole === 'admin' || state.activeRole === 'teacher';

  const expected = state.students.reduce((a, s) => a + s.monthlyFee, 0);
  const collected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const pending = Math.max(0, expected - collected);
  const paidCount = state.students.filter((s) => s.feeStatus === 'paid').length;
  const overdueCount = state.students.filter((s) => s.feeStatus === 'overdue').length;

  const list = useMemo(() => {
    if (isParent) return state.students.filter((s) => s.id === state.activeStudentId);
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      if (batchFilter !== 'all' && s.batchId !== batchFilter) return false;
      if (statusFilter !== 'all' && s.feeStatus !== statusFilter) return false;
      return !q || s.fullName.toLowerCase().includes(q) || s.parentName.toLowerCase().includes(q) || s.parentPhone.includes(q);
    });
  }, [state.students, isParent, state.activeStudentId, search, statusFilter, batchFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Dedicated Fee Column · Zero Awkward Chasing"
        title={isParent ? 'Fees & Official Receipts' : 'Fees Aayi? — Tuition Collection Ledger'}
        description={
          isParent
            ? 'Check tuition fee balance, simulate UPI payment (demo), and print your receipt anytime.'
            : 'Track who has paid fees vs pending/overdue in one dedicated column — send polite WhatsApp reminders in one click.'
        }
      />

      {!isParent && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <StatCard label="Expected (Dec)" value={formatINR(expected)} hint="100 students (11–12)" accent="navy" />
          <StatCard label="Fees Aayi (Paid)" value={formatINR(collected)} hint={`${paidCount} fully paid`} accent="success" />
          <StatCard label="Pending Balance" value={formatINR(pending)} hint={`${state.students.length - paidCount} remaining`} accent="gold" />
          <StatCard label="Overdue" value={overdueCount} hint="Send gentle reminder" accent="danger" />
        </div>
      )}

      {!isParent && (
        <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
            <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student, parent, or phone..." />
          </div>
          <Select className="sm:w-44" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
            <option value="all">All Batches</option>
            {state.batches.map((b) => <option key={b.id} value={b.id}>{b.code} — {b.name}</option>)}
          </Select>
          <Select className="sm:w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="overdue">Overdue</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="paid">Fees Aayi (Paid)</option>
          </Select>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-surface-muted/80 border-b border-border text-left text-[11px] font-semibold uppercase text-muted-foreground">
                <th className="py-3 px-4">Student &amp; Parent</th>
                <th className="py-3 px-3">Batch</th>
                <th className="py-3 px-3 text-right">Monthly Fee</th>
                <th className="py-3 px-3 text-right">Paid</th>
                <th className="py-3 px-3 text-right">Balance</th>
                <th className="py-3 px-3">Fees Aayi?</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((stu) => {
                const batch = state.batches.find((b) => b.id === stu.batchId);
                const bal = Math.max(0, stu.monthlyFee - stu.feePaid);
                return (
                  <tr key={stu.id} className="hover:bg-surface-muted/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{stu.fullName}</div>
                      <div className="text-[11px] text-muted-foreground">{stu.parentName} · {stu.parentPhone}</div>
                    </td>
                    <td className="py-3 px-3"><Badge tone="navy">{batch?.code}</Badge></td>
                    <td className="py-3 px-3 text-right tabular-nums">{formatINR(stu.monthlyFee)}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-verdigris font-medium">{formatINR(stu.feePaid)}</td>
                    <td className="py-3 px-3 text-right tabular-nums font-bold">{formatINR(bal)}</td>
                    <td className="py-3 px-3">
                      <Badge tone={stu.feeStatus === 'paid' ? 'success' : stu.feeStatus === 'overdue' ? 'danger' : stu.feeStatus === 'partial' ? 'warning' : 'info'}>
                        {stu.feeStatus === 'paid' ? '✓ Fees Aayi' : stu.feeStatus === 'overdue' ? 'Overdue' : stu.feeStatus === 'partial' ? 'Partial' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {bal > 0 && canCollect && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReminderPreview(sendFeeReminder(stu.id))}
                          >
                            <BellRing className="h-3.5 w-3.5 text-gold-600" /> Remind
                          </Button>
                        )}
                        {bal > 0 && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setPayStu(stu);
                              setPayAmt(String(bal));
                              setPayMode(isParent ? 'UPI (Demo)' : 'Cash');
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> {isParent ? 'Pay (Demo)' : 'Mark Paid'}
                          </Button>
                        )}
                        {stu.receiptNo && (
                          <Button variant="ghost" size="sm" onClick={() => setReceiptStu(stu)}>
                            <Receipt className="h-3.5 w-3.5" /> Receipt
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Collect Payment Modal */}
      {payStu && (
        <Modal
          open
          onClose={() => setPayStu(null)}
          title="Record Fee Payment (Demo)"
          subtitle={`${payStu.fullName} · Parent: ${payStu.parentName}`}
          footer={
            <>
              <Button variant="outline" onClick={() => setPayStu(null)}>Cancel</Button>
              <Button variant="success" onClick={() => {
                const updated = recordFeePayment(payStu.id, Number(payAmt) || 0, payMode);
                setPayStu(null);
                if (updated) setReceiptStu(updated);
              }}>
                Confirm {formatINR(Number(payAmt) || 0)}
              </Button>
            </>
          }
        >
          <div className="space-y-3.5 text-xs">
            <div className="rounded bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
              Demo transaction only — no real money transferred.
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Amount (INR)</Label><Input type="number" min={1} max={payStu.monthlyFee - payStu.feePaid} value={payAmt} onChange={(e) => setPayAmt(e.target.value)} /></div>
              <div>
                <Label>Mode</Label>
                <Select value={payMode} onChange={(e) => setPayMode(e.target.value as 'UPI (Demo)' | 'Cash' | 'Cheque')}>
                  <option value="Cash">Cash</option>
                  <option value="UPI (Demo)">UPI (Demo)</option>
                  <option value="Cheque">Cheque</option>
                </Select>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Reminder Preview Modal */}
      <Modal
        open={Boolean(reminderPreview)}
        onClose={() => setReminderPreview(null)}
        title="Polite Fee Reminder Queued (Demo)"
        subtitle="Ready to copy into WhatsApp Business or simulated send"
        footer={
          <>
            <Button variant="outline" onClick={() => {
              navigator.clipboard?.writeText(reminderPreview || '').catch(() => {});
              toast.success('Copied polite fee reminder!');
            }}>
              <Copy className="h-3.5 w-3.5" /> Copy Message
            </Button>
            <Button onClick={() => setReminderPreview(null)}>Done</Button>
          </>
        }
      >
        <div className="rounded-md border border-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-xs leading-relaxed">
          {reminderPreview}
        </div>
      </Modal>

      {/* Receipt Modal */}
      {receiptStu && (
        <Modal
          open
          onClose={() => setReceiptStu(null)}
          title="Tuition Fee Receipt (Demo)"
          subtitle={`Receipt No: ${receiptStu.receiptNo}`}
          footer={
            <>
              <Button variant="outline" onClick={() => setReceiptStu(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /> Print / PDF</Button>
            </>
          }
        >
          <div className="border border-slate-200 rounded-md p-5 bg-white text-slate-900 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-10 w-10 rounded-full border" />
                <div>
                  <div className="font-display font-bold text-base">B.S. Academy</div>
                  <div className="text-[11px] text-slate-500">Sector 7, Karnal · Tuition Receipt</div>
                </div>
              </div>
              <Badge tone="danger">DEMO</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div><span className="text-slate-500 block">Student</span><strong>{receiptStu.fullName}</strong></div>
              <div><span className="text-slate-500 block">Receipt No</span><strong className="font-mono">{receiptStu.receiptNo}</strong></div>
              <div><span className="text-slate-500 block">Parent</span>{receiptStu.parentName}</div>
              <div><span className="text-slate-500 block">Mode &amp; Date</span>{receiptStu.lastPaymentMode || 'Cash'} · {receiptStu.lastPaidDate || 'Dec 2026'}</div>
            </div>
            <div className="border-t pt-3 flex justify-between text-sm font-bold">
              <span>Amount Received</span>
              <span>{formatINR(receiptStu.feePaid)}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
