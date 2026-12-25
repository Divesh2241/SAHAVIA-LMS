import React from 'react';
import { Printer, ShieldCheck } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { FeePayment } from '@/types/domain';
import { formatDateShort, formatINR, getInvoiceNet } from '@/lib/utils';

export const FeeReceiptModal: React.FC<{
  open: boolean;
  onClose: () => void;
  payment: FeePayment | null;
}> = ({ open, onClose, payment }) => {
  const { state } = useApp();
  if (!payment) return null;

  const invoice = state.feeInvoices.find((i) => i.id === payment.invoiceId);
  const student = state.students.find((s) => s.id === payment.studentId);
  const batch = student ? state.batches.find((b) => b.id === student.batchId) : undefined;
  const parent = student ? state.parents.find((p) => p.id === student.parentId) : undefined;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Official Fee Receipt"
      subtitle={`Receipt ${payment.receiptNo} · Simulated Demo Transaction`}
      maxWidth="max-w-xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Download PDF
          </Button>
        </>
      }
    >
      <div className="border border-slate-300 rounded-lg p-6 bg-white text-slate-900 space-y-5">
        <div className="flex items-start justify-between border-b-2 border-navy pb-4">
          <div className="flex items-center gap-3">
            <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-12 w-12 rounded-full border border-slate-200" />
            <div>
              <h2 className="font-display text-xl font-semibold text-navy">B.S. Academy</h2>
              <p className="text-[11px] text-slate-600">Sector 7, Karnal, Haryana 132001</p>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-burgundy">Fee Payment Receipt</p>
            </div>
          </div>
          <div className="text-right text-xs">
            <Badge tone="danger">DEMO RECEIPT</Badge>
            <div className="font-mono font-semibold mt-1">{payment.receiptNo}</div>
            <div className="text-slate-500">{formatDateShort(payment.paidAt)}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><div className="text-slate-500">Student</div><div className="font-semibold">{student?.fullName}</div></div>
          <div><div className="text-slate-500">Admission No</div><div className="font-mono font-medium">{student?.admissionNo}</div></div>
          <div><div className="text-slate-500">Batch</div><div className="font-medium">{batch?.name}</div></div>
          <div><div className="text-slate-500">Parent / Guardian</div><div className="font-medium">{parent?.fullName}</div></div>
          <div><div className="text-slate-500">Payment Mode</div><div className="font-medium">{payment.mode}</div></div>
          <div><div className="text-slate-500">Reference ID</div><div className="font-mono text-[11px]">{payment.transactionRef}</div></div>
        </div>

        <div className="border-t border-b border-slate-200 py-3 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span>{invoice?.title || 'Tuition Fee Installment'} ({invoice?.invoiceNo})</span>
            <span className="tabular-nums">{invoice ? formatINR(getInvoiceNet(invoice)) : formatINR(payment.amount)}</span>
          </div>
          {invoice && invoice.scholarship > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Scholarship Applied</span>
              <span className="tabular-nums">− {formatINR(invoice.scholarship)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-dashed border-slate-300 text-sm font-semibold text-navy">
            <span>Amount Received</span>
            <span className="tabular-nums">{formatINR(payment.amount)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700" />
          <span>Simulated demo transaction. No real money has been debited or transferred.</span>
        </div>
      </div>
    </Modal>
  );
};
