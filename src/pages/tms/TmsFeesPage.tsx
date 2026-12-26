import React, { useMemo, useState } from 'react';
import { Copy, Printer, Receipt, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TmsStudent } from '@/data/tmsSeed';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export const TmsFeesPage: React.FC = () => {
  const { state, recordFeePayment, sendFeeReminder } = useTms();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [payStu, setPayStu] = useState<TmsStudent | null>(null);
  const [payAmt, setPayAmt] = useState('');
  const [payMode, setPayMode] = useState<'UPI (Demo)' | 'Cash' | 'Cheque'>('Cash');
  const [receiptStu, setReceiptStu] = useState<TmsStudent | null>(null);
  const [reminderPreview, setReminderPreview] = useState<string | null>(null);

  const isParent = state.activeRole === 'parent';
  const canManage = state.activeRole === 'admin' || state.activeRole === 'teacher';

  const expected = state.students.reduce((a, s) => a + s.monthlyFee, 0);
  const collected = state.students.reduce((a, s) => a + s.feePaid, 0);
  const pending = Math.max(0, expected - collected);

  const list = useMemo(() => {
    if (isParent) return state.students.filter((s) => s.id === state.activeStudentId);
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      if (statusFilter !== 'all' && s.feeStatus !== statusFilter) return false;
      return !q || s.fullName.toLowerCase().includes(q) || s.parentName.toLowerCase().includes(q);
    });
  }, [state.students, isParent, state.activeStudentId, search, statusFilter]);

  const PAGE_SIZE = 25;
  const visibleList = useMemo(() => {
    if (showAll || isParent) return list;
    const safePage = Math.min(page, Math.max(1, Math.ceil(list.length / PAGE_SIZE)));
    return list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  }, [list, page, showAll, isParent]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isParent ? 'Parent Billing & Receipts' : 'Tuition Fee Ledger · Parent Alerts Only'}
        title={isParent ? 'Fees & Receipts' : 'Fees'}
        description={
          isParent
            ? 'Your ward tuition balance and downloadable receipts.'
            : 'Fee reminders are sent exclusively to Parents via App and WhatsApp (never to students).'
        }
      />

      {!isParent && (
        <div className="grid sm:grid-cols-3 gap-5">
          <Card className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Expected (Dec)</div>
            <div className="font-display text-[28px] font-medium text-foreground mt-2 tabular-nums leading-none">{formatINR(expected)}</div>
          </Card>
          <Card className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Received</div>
            <div className="font-display text-[28px] font-medium text-verdigris mt-2 tabular-nums leading-none">{formatINR(collected)}</div>
          </Card>
          <Card className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">Pending</div>
            <div className="font-display text-[28px] font-medium text-oxide mt-2 tabular-nums leading-none">{formatINR(pending)}</div>
          </Card>
        </div>
      )}

      {!isParent && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
            <Input className="pl-9 bg-surface" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search student or parent..." />
          </div>
          <Select className="sm:w-44 bg-surface" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">All Status</option>
            <option value="overdue">Overdue</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
          </Select>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-border bg-surface-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="py-3.5 px-6">Student &amp; Parent</th>
                <th className="py-3.5 px-4 text-right">Balance</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleList.map((stu) => {
                const bal = Math.max(0, stu.monthlyFee - stu.feePaid);
                return (
                  <tr key={stu.id} className="hover:bg-surface-muted/35">
                    <td className="py-4 px-6">
                      <div className="font-medium text-foreground">{stu.fullName}</div>
                      <div className="text-[12px] text-muted-foreground">{stu.parentName} · {stu.parentPhone}</div>
                    </td>
                    <td className="py-4 px-4 text-right font-semibold tabular-nums">{formatINR(bal)}</td>
                    <td className="py-4 px-4">
                      <Badge tone={stu.feeStatus === 'paid' ? 'success' : stu.feeStatus === 'overdue' ? 'danger' : stu.feeStatus === 'partial' ? 'warning' : 'info'}>
                        {stu.feeStatus === 'paid' ? 'Paid' : stu.feeStatus.charAt(0).toUpperCase() + stu.feeStatus.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        {bal > 0 && canManage && (
                          <Button variant="outline" size="sm" onClick={() => setReminderPreview(sendFeeReminder(stu.id))}>
                            Notify Parent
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
                            {isParent ? 'Pay (Demo)' : 'Mark Paid'}
                          </Button>
                        )}
                        {stu.receiptNo && (
                          <Button variant="ghost" size="sm" onClick={() => setReceiptStu(stu)}>
                            <Receipt className="h-4 w-4" /> Receipt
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
        {!isParent && (
          <Pagination
            total={list.length}
            page={page}
            pageSize={PAGE_SIZE}
            showAll={showAll}
            onPageChange={setPage}
            onToggleShowAll={() => setShowAll((v) => !v)}
          />
        )}
      </Card>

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
              }}>Confirm</Button>
            </>
          }
        >
          <div className="space-y-4 text-sm">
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
            <p className="text-xs text-muted-foreground">Simulated payment receipt — no real money transferred.</p>
          </div>
        </Modal>
      )}

      <Modal
        open={Boolean(reminderPreview)}
        onClose={() => setReminderPreview(null)}
        title="Sent to Parent — App + WhatsApp (Demo)"
        footer={
          <>
            <Button variant="outline" onClick={() => {
              navigator.clipboard?.writeText(reminderPreview || '').catch(() => {});
              toast.success('Copied WhatsApp reminder');
            }}>
              <Copy className="h-3.5 w-3.5" /> Copy for WhatsApp
            </Button>
            <Button onClick={() => setReminderPreview(null)}>Done</Button>
          </>
        }
      >
        <div className="rounded-[3px] border border-border bg-surface-muted/50 p-4 text-[13.5px] leading-relaxed">
          {reminderPreview}
        </div>
      </Modal>

      {receiptStu && (
        <Modal
          open
          onClose={() => setReceiptStu(null)}
          title="Fee Receipt (Demo)"
          subtitle={receiptStu.receiptNo}
          footer={
            <>
              <Button variant="outline" onClick={() => setReceiptStu(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
            </>
          }
        >
          <div className="space-y-4 text-sm p-1">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-display text-lg font-semibold">B.S. Academy</div>
                <div className="text-xs text-muted-foreground">Sector 7, Karnal</div>
              </div>
              <Badge tone="gold">Demo</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-muted-foreground block">Student</span><strong>{receiptStu.fullName}</strong></div>
              <div><span className="text-muted-foreground block">Receipt</span><strong className="tabular-nums">{receiptStu.receiptNo}</strong></div>
              <div><span className="text-muted-foreground block">Parent</span>{receiptStu.parentName}</div>
              <div><span className="text-muted-foreground block">Paid On</span>{receiptStu.lastPaidDate || 'Dec 2026'}</div>
            </div>
            <div className="border-t border-border pt-3 flex justify-between font-semibold tabular-nums">
              <span>Amount Received</span>
              <span>{formatINR(receiptStu.feePaid)}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
