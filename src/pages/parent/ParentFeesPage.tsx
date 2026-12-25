import React, { useState } from 'react';
import { CreditCard, Receipt, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { FeeBadge } from '@/components/shared/StatusBadge';
import { FeeReceiptModal } from '@/components/shared/FeeReceiptModal';
import { Button, Card } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { FeePayment } from '@/types/domain';
import { formatDateShort, formatINR, getInvoiceBalance, getInvoiceNet } from '@/lib/utils';

export const ParentFeesPage: React.FC = () => {
  const { state, simulateFeePayment } = useApp();
  const [receipt, setReceipt] = useState<FeePayment | null>(null);

  const parentId = state.session?.userId || 'par-gupta';
  const parent = state.parents.find((p) => p.id === parentId) || state.parents[0];
  const childId = state.session?.activeChildId && parent.childIds.includes(state.session.activeChildId)
    ? state.session.activeChildId
    : parent.childIds[0];
  const child = state.students.find((s) => s.id === childId) || state.students[0];

  const invoices = state.feeInvoices.filter((i) => i.studentId === child.id);
  const payments = state.feePayments.filter((p) => p.studentId === child.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`Fees & Receipts · ${child.fullName}`}
        title="Fee Balance & Payment History"
        description="Complete fee transparency without calling the academy office. Download official receipts anytime."
      />

      <div className="rounded-md border border-amber-200 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span><strong>Demo Payment Mode:</strong> Clicking Pay simulates a Razorpay/UPI payment locally and generates a demo receipt. No real money is transferred.</span>
      </div>

      <Card className="divide-y divide-border">
        {invoices.map((inv) => {
          const bal = getInvoiceBalance(inv);
          const pay = payments.find((p) => p.invoiceId === inv.id);
          return (
            <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{inv.title}</span>
                  <FeeBadge status={inv.status} />
                </div>
                <div className="text-muted-foreground font-mono mt-0.5">{inv.invoiceNo} · Due {formatDateShort(inv.dueDate)}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  Net: {formatINR(getInvoiceNet(inv))} · Scholarship: {formatINR(inv.scholarship)} · Paid: {formatINR(inv.paidAmount)} · Balance: <strong>{formatINR(bal)}</strong>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                {bal > 0 && (
                  <Button size="sm" onClick={() => {
                    const p = simulateFeePayment(inv.id, bal, 'UPI (Demo)');
                    if (p) setReceipt(p);
                  }}>
                    <CreditCard className="h-3.5 w-3.5" /> Demo Pay {formatINR(bal)}
                  </Button>
                )}
                {pay && (
                  <Button variant="outline" size="sm" onClick={() => setReceipt(pay)}>
                    <Receipt className="h-3.5 w-3.5" /> Download Receipt
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </Card>

      <FeeReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} payment={receipt} />
    </div>
  );
};
