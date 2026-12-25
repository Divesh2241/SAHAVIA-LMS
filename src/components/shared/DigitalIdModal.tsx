import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { useApp } from '@/store/AppContext';

export const DigitalIdModal: React.FC<{
  open: boolean;
  onClose: () => void;
  studentId: string;
}> = ({ open, onClose, studentId }) => {
  const { state } = useApp();
  const student = state.students.find((s) => s.id === studentId);
  if (!student) return null;
  const batch = state.batches.find((b) => b.id === student.batchId);
  const parent = state.parents.find((p) => p.id === student.parentId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Digital Student ID Card"
      subtitle="QR-enabled smart identity card for campus attendance & library access"
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print ID Card
          </Button>
        </>
      }
    >
      <div className="mx-auto max-w-[340px] rounded-xl overflow-hidden border border-navy/20 shadow-elevated bg-white text-slate-900">
        <div className="bg-navy text-white px-5 py-4 flex items-center justify-between border-b-4 border-gold">
          <div className="flex items-center gap-2.5">
            <img src="/bs-academy-logo.png" alt="B.S. Academy" className="h-10 w-10 rounded-full bg-white p-0.5" />
            <div>
              <div className="font-display font-semibold text-base leading-none">B.S. Academy</div>
              <div className="text-[10px] text-white/75 mt-1">Sector 7, Karnal · 2026–27</div>
            </div>
          </div>
          <span className="text-[9px] font-semibold bg-red-600 px-1.5 py-0.5 rounded uppercase">Demo</span>
        </div>

        <div className="p-5 flex flex-col items-center text-center">
          <div className="h-16 w-16 rounded-full bg-navy-50 border-2 border-navy/15 flex items-center justify-center font-display text-2xl font-semibold text-navy">
            {student.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
          </div>
          <h3 className="font-display text-xl font-semibold text-navy mt-2.5">{student.fullName}</h3>
          <p className="text-xs font-medium text-burgundy">{batch?.name} · Roll No {student.rollNo}</p>

          <div className="w-full grid grid-cols-2 gap-2 text-left text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3 mt-4">
            <div><span className="text-slate-500 block">Admission No</span><span className="font-mono font-semibold">{student.admissionNo}</span></div>
            <div><span className="text-slate-500 block">Blood Group</span><span className="font-semibold">{student.bloodGroup}</span></div>
            <div className="col-span-2"><span className="text-slate-500 block">Guardian</span><span className="font-medium">{parent?.fullName} ({parent?.phone})</span></div>
          </div>

          <div className="mt-4 p-2.5 border border-slate-200 rounded-lg bg-white">
            <QRCodeSVG value={`BSA-ID:${student.admissionNo}:${student.id}`} size={92} fgColor="#121E52" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1.5">Scan at biometric/RFID kiosk · Valid until 31 Mar 2027</p>
        </div>
      </div>
    </Modal>
  );
};
