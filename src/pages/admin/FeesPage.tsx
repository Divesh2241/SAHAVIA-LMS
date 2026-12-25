import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CreditCard,
  Download,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { FeeBadge } from '@/components/shared/StatusBadge';
import { FeeReceiptModal } from '@/components/shared/FeeReceiptModal';
import { Badge, Button, Card, Input, Label, Modal, Select, Tabs } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { exportToCsv, formatDateShort, formatINR, getInvoiceBalance, getInvoiceNet } from '@/lib/utils';
import { POLITE_TEMPLATES } from '@/lib/notifications';
import { FeeInvoice, FeePayment, NotificationChannel } from '@/types/domain';

export const FeesPage: React.FC = () => {
  const { state, sendFeeReminder, simulateFeePayment, createFeeInvoice } = useApp();
  const [tab, setTab] = useState('invoices');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [reminderInv, setReminderInv] = useState<FeeInvoice | null>(null);
  const [remChannel, setRemChannel] = useState<NotificationChannel>('whatsapp');
  const [payInv, setPayInv] = useState<FeeInvoice | null>(null);
  const [payAmt, setPayAmt] = useState('');
  const [payMode, setPayMode] = useState<FeePayment['mode']>('UPI (Demo)');
  const [receipt, setReceipt] = useState<FeePayment | null>(null);

  const [newInvOpen, setNewInvOpen] = useState(false);
  const [niStudent, setNiStudent] = useState('stu-12com-18');
  const [niTitle, setNiTitle] = useState('January 2027 Tuition Fee');
  const [niAmount, setNiAmount] = useState(4200);
  const [niDiscount, setNiDiscount] = useState(0);
  const [niDue, setNiDue] = useState('2027-01-10');

  const totals = useMemo(() => {
    const billed = state.feeInvoices.reduce((a, i) => a + getInvoiceNet(i), 0);
    const collected = state.feeInvoices.reduce((a, i) => a + i.paidAmount, 0);
    const outstanding = state.feeInvoices.reduce((a, i) => a + getInvoiceBalance(i), 0);
    const overdueCount = state.feeInvoices.filter((i) => i.status === 'overdue').length;
    return { billed, collected, outstanding, overdueCount };
  }, [state.feeInvoices]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.feeInvoices
      .filter((i) => {
        if (statusFilter !== 'all' && i.status !== statusFilter) return false;
        if (!q) return true;
        const stu = state.students.find((s) => s.id === i.studentId);
        return (
          i.invoiceNo.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          (stu?.fullName.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => (a.studentId === 'stu-12com-18' ? -1 : b.studentId === 'stu-12com-18' ? 1 : b.dueDate.localeCompare(a.dueDate)));
  }, [state.feeInvoices, state.students, search, statusFilter]);

  const openPay = (inv: FeeInvoice) => {
    setPayInv(inv);
    setPayAmt(String(getInvoiceBalance(inv)));
    setPayMode('UPI (Demo)');
  };

  const confirmDemoPay = () => {
    if (!payInv) return;
    const p = simulateFeePayment(payInv.id, Number(payAmt), payMode);
    setPayInv(null);
    if (p) setReceipt(p);
  };

  const handleExport = () => {
    exportToCsv(
      'bs-academy-fee-ledger.csv',
      filteredInvoices.map((inv) => {
        const stu = state.students.find((s) => s.id === inv.studentId);
        return {
          InvoiceNo: inv.invoiceNo,
          Student: stu?.fullName || '',
          Title: inv.title,
          NetAmount: getInvoiceNet(inv),
          Paid: inv.paidAmount,
          Balance: getInvoiceBalance(inv),
          DueDate: inv.dueDate,
          Status: inv.status,
          RemindersSent: inv.remindersSent,
        };
      })
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Finance · Automated Fee Engine"
        title="Fees, Reminders & Receipts"
        description="Manage fee structures, scholarships, polite automated parent reminders, simulated demo payments, and official printable receipts."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
            <Button size="sm" onClick={() => setNewInvOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> New Invoice
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Billed (FY)" value={formatINR(totals.billed)} accent="navy" />
        <StatCard label="Total Collected" value={formatINR(totals.collected)} trendTone="up" accent="success" />
        <StatCard label="Outstanding Dues" value={formatINR(totals.outstanding)} accent="gold" />
        <StatCard label="Overdue Invoices" value={totals.overdueCount} hint="Eligible for polite reminder" accent="danger" />
      </div>

      <div className="rounded-md border border-amber-200 bg-amber-50/80 dark:bg-amber-950/30 dark:border-amber-800/60 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span><strong>Demo Payment Mode:</strong> All payment transactions and WhatsApp/SMS reminders are simulated locally. No real money is transferred.</span>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'invoices', label: 'Fee Invoices', count: state.feeInvoices.length },
          { key: 'payments', label: 'Payment History & Receipts', count: state.feePayments.length },
          { key: 'structures', label: 'Fee Structures', count: state.feeStructures.length },
        ]}
      />

      {tab === 'invoices' && (
        <div className="space-y-3">
          <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
              <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student (e.g. Aarav Gupta) or invoice no..." />
            </div>
            <Select className="sm:w-44" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
            </Select>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 px-4">Invoice / Student</th>
                    <th className="py-3 px-4">Installment</th>
                    <th className="py-3 px-4 text-right">Net</th>
                    <th className="py-3 px-4 text-right">Paid</th>
                    <th className="py-3 px-4 text-right">Balance</th>
                    <th className="py-3 px-4">Due</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredInvoices.slice(0, 50).map((inv) => {
                    const stu = state.students.find((s) => s.id === inv.studentId);
                    const batch = stu ? state.batches.find((b) => b.id === stu.batchId) : undefined;
                    const bal = getInvoiceBalance(inv);
                    const existingPay = state.feePayments.find((p) => p.invoiceId === inv.id);
                    return (
                      <tr key={inv.id} className="hover:bg-surface-muted/40">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-foreground">{stu?.fullName || inv.studentId}</div>
                          <div className="text-[11px] text-muted-foreground font-mono">{inv.invoiceNo} · {batch?.code}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div>{inv.title}</div>
                          {(inv.scholarship > 0 || inv.discount > 0) && (
                            <div className="text-[10px] text-emerald-700">Concession: {formatINR(inv.scholarship + inv.discount)}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">{formatINR(getInvoiceNet(inv))}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-emerald-700">{formatINR(inv.paidAmount)}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-semibold">{formatINR(bal)}</td>
                        <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{formatDateShort(inv.dueDate)}</td>
                        <td className="py-3 px-4"><FeeBadge status={inv.status} /></td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            {bal > 0 && (
                              <>
                                <Button variant="outline" size="sm" onClick={() => setReminderInv(inv)}>
                                  <BellRing className="h-3.5 w-3.5 text-gold-600" /> Remind
                                </Button>
                                <Button size="sm" onClick={() => openPay(inv)}>
                                  <CreditCard className="h-3.5 w-3.5" /> Pay
                                </Button>
                              </>
                            )}
                            {existingPay && (
                              <Button variant="ghost" size="sm" onClick={() => setReceipt(existingPay)}>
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
        </div>
      )}

      {tab === 'payments' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Ref</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.feePayments.slice(0, 60).map((p) => {
                  const stu = state.students.find((s) => s.id === p.studentId);
                  return (
                    <tr key={p.id} className="hover:bg-surface-muted/40">
                      <td className="py-3 px-4 font-mono font-semibold">{p.receiptNo}</td>
                      <td className="py-3 px-4 font-medium">{stu?.fullName}</td>
                      <td className="py-3 px-4"><Badge tone="navy">{p.mode}</Badge></td>
                      <td className="py-3 px-4 font-mono text-[11px] text-muted-foreground">{p.transactionRef}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold text-emerald-700">{formatINR(p.amount)}</td>
                      <td className="py-3 px-4 text-muted-foreground">{formatDateShort(p.paidAt)}</td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => setReceipt(p)}>
                          <Receipt className="h-3.5 w-3.5" /> View Receipt
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'structures' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.feeStructures.map((fs) => (
            <Card key={fs.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Class {fs.classLevel} — {fs.stream}</h3>
                <Badge tone="gold">2026–27</Badge>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Monthly Plan</span><strong className="tabular-nums">{formatINR(fs.monthlyFee)}</strong></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Quarterly Plan</span><strong className="tabular-nums">{formatINR(fs.quarterlyFee)}</strong></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Annual Plan</span><strong className="tabular-nums">{formatINR(fs.annualFee)}</strong></div>
                <div className="flex justify-between border-t border-border pt-1.5"><span className="text-muted-foreground">One-time Admission</span><span className="tabular-nums">{formatINR(fs.admissionFee)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Exam / Assessment Fee</span><span className="tabular-nums">{formatINR(fs.examFee)}</span></div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reminder Preview Modal */}
      {reminderInv && (() => {
        const stu = state.students.find((s) => s.id === reminderInv.studentId);
        const msg = POLITE_TEMPLATES.feeReminder({
          studentName: stu?.fullName || '',
          invoiceNo: reminderInv.invoiceNo,
          balanceLabel: formatINR(getInvoiceBalance(reminderInv)),
          dueDate: formatDateShort(reminderInv.dueDate),
        });
        return (
          <Modal
            open
            onClose={() => setReminderInv(null)}
            title="Preview Polite Fee Reminder"
            subtitle={`Simulated dispatch to ${stu?.fullName}'s parent`}
            footer={
              <>
                <Button variant="outline" onClick={() => setReminderInv(null)}>Cancel</Button>
                <Button onClick={() => { sendFeeReminder(reminderInv.id, remChannel); setReminderInv(null); }}>
                  <BellRing className="h-3.5 w-3.5" /> Simulate Send ({remChannel.toUpperCase()})
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <div>
                <Label>Notification Channel</Label>
                <Select value={remChannel} onChange={(e) => setRemChannel(e.target.value as NotificationChannel)}>
                  <option value="whatsapp">WhatsApp Business (Simulated)</option>
                  <option value="sms">SMS Gateway (Simulated)</option>
                  <option value="email">Email (Simulated)</option>
                  <option value="in_app">In-App Parent Portal</option>
                </Select>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {msg}
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Simulated Payment Gateway Modal */}
      {payInv && (() => {
        const stu = state.students.find((s) => s.id === payInv.studentId);
        return (
          <Modal
            open
            onClose={() => setPayInv(null)}
            title="Simulated Fee Payment Gateway"
            subtitle={`${stu?.fullName} · ${payInv.invoiceNo} · DEMO ONLY`}
            footer={
              <>
                <Button variant="outline" onClick={() => setPayInv(null)}>Cancel</Button>
                <Button variant="success" onClick={confirmDemoPay}>
                  Confirm Demo Payment ({formatINR(Number(payAmt) || 0)})
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                <strong>DEMO TRANSACTION:</strong> This simulates an instant Razorpay/UPI confirmation and generates a printable receipt. No real money is moved.
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><Label>Amount (Partial allowed)</Label><Input type="number" min={1} max={getInvoiceBalance(payInv)} value={payAmt} onChange={(e) => setPayAmt(e.target.value)} /></div>
                <div>
                  <Label>Payment Mode</Label>
                  <Select value={payMode} onChange={(e) => setPayMode(e.target.value as FeePayment['mode'])}>
                    <option value="UPI (Demo)">UPI (Demo)</option>
                    <option value="Card (Demo)">Card (Demo)</option>
                    <option value="Net Banking (Demo)">Net Banking (Demo)</option>
                    <option value="Cash (Counter)">Cash (Counter)</option>
                  </Select>
                </div>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* New Invoice Modal */}
      <Modal
        open={newInvOpen}
        onClose={() => setNewInvOpen(false)}
        title="Generate Custom Fee Invoice"
        footer={
          <>
            <Button variant="outline" onClick={() => setNewInvOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              const stu = state.students.find((s) => s.id === niStudent);
              if (!stu) return;
              createFeeInvoice({
                studentId: stu.id, batchId: stu.batchId, title: niTitle, planType: 'monthly',
                amount: Number(niAmount), discount: Number(niDiscount), scholarship: Math.round((Number(niAmount) * stu.scholarshipPercent) / 100),
                lateFee: 0, paidAmount: 0, dueDate: niDue, status: 'pending',
              });
              setNewInvOpen(false);
            }}>Create Invoice</Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Label>Select Student</Label>
            <Select value={niStudent} onChange={(e) => setNiStudent(e.target.value)}>
              {state.students.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.admissionNo})</option>)}
            </Select>
          </div>
          <div className="sm:col-span-2"><Label>Invoice Title</Label><Input value={niTitle} onChange={(e) => setNiTitle(e.target.value)} /></div>
          <div><Label>Base Amount (INR)</Label><Input type="number" value={niAmount} onChange={(e) => setNiAmount(Number(e.target.value))} /></div>
          <div><Label>Discount (INR)</Label><Input type="number" value={niDiscount} onChange={(e) => setNiDiscount(Number(e.target.value))} /></div>
          <div><Label>Due Date</Label><Input type="date" value={niDue} onChange={(e) => setNiDue(e.target.value)} /></div>
        </div>
      </Modal>

      <FeeReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} payment={receipt} />
    </div>
  );
};
