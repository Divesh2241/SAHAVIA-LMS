import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createTmsSeedState,
  TMS_TODAY,
  TmsAttendanceStatus,
  TmsMediaItem,
  TmsNotice,
  TmsRole,
  TmsState,
  TmsStudent,
  TmsTimetableSlot,
} from '@/data/tmsSeed';
import { formatINR, uid } from '@/lib/utils';
import { toast } from 'sonner';

const TMS_STORAGE_KEY = 'sahavia_tms_bs_academy_v2';

function loadTmsState(): TmsState {
  try {
    const raw = localStorage.getItem(TMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TmsState;
      if (
        parsed &&
        parsed.version === 2 &&
        Array.isArray(parsed.students) &&
        parsed.students.length > 0 &&
        Array.isArray(parsed.timetable)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed
  }
  return createTmsSeedState();
}

function nowTime12(): string {
  return new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).toUpperCase();
}

interface TmsContextValue {
  state: TmsState;
  setRole: (role: TmsRole) => void;
  resetTms: () => void;
  markAttendance: (studentId: string, date: string, status: TmsAttendanceStatus, arrivalTime?: string) => void;
  markBatchAllPresent: (batchId: string | 'all', date: string) => void;
  shareAbsenteesWithParents: (date: string, studentIds: string[]) => string;
  recordFeePayment: (studentId: string, amount: number, mode: 'UPI (Demo)' | 'Cash' | 'Cheque') => TmsStudent | null;
  sendFeeReminder: (studentId: string) => string;
  addStudent: (payload: {
    fullName: string;
    batchId: string;
    parentName: string;
    parentPhone: string;
    monthlyFee: number;
  }) => void;
  addHomework: (payload: {
    title: string;
    subject: string;
    batchId: string;
    dueDate: string;
    instructions: string;
    attachment?: string;
  }) => void;
  submitHomework: (homeworkId: string, studentId: string, answerNote: string) => void;
  saveResult: (payload: {
    testTitle: string;
    subject: string;
    batchId: string;
    maxMarks: number;
    marks: Record<string, number>;
  }) => void;
  addMediaItem: (payload: Omit<TmsMediaItem, 'id'>) => void;
  addNotice: (payload: { title: string; body: string; audience: TmsNotice['audience'] }) => void;
  submitParentLeave: (payload: { studentId: string; fromDate: string; toDate: string; reason: string }) => void;
  reviewLeave: (leaveId: string, approve: boolean) => void;
  addTimetableSlot: (payload: Omit<TmsTimetableSlot, 'id' | 'createdBy'>) => void;
  rescheduleSlot: (
    slotId: string,
    payload: { date: string; startTime: string; endTime: string; room: string; teacher: string; note?: string; cancel?: boolean }
  ) => void;
  deleteTimetableSlot: (slotId: string) => void;
}

const TmsContext = createContext<TmsContextValue | null>(null);

export const TmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<TmsState>(loadTmsState);

  useEffect(() => {
    try {
      localStorage.setItem(TMS_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const setRole = useCallback((role: TmsRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const resetTms = useCallback(() => {
    localStorage.removeItem(TMS_STORAGE_KEY);
    setState((prev) => ({ ...createTmsSeedState(), activeRole: prev.activeRole }));
    toast.success('TMS reset to 100 fresh Class 11–12 demo students.');
  }, []);

  const markAttendance = useCallback((studentId: string, date: string, status: TmsAttendanceStatus, customTime?: string) => {
    setState((prev) => {
      const marker = prev.activeRole === 'admin' ? 'Admin' : 'Ashish Rathi';
      const idx = prev.attendance.findIndex((a) => a.studentId === studentId && a.date === date);
      const arrivalTime =
        status === 'present' || status === 'late'
          ? customTime || (idx >= 0 && prev.attendance[idx].arrivalTime) || nowTime12()
          : undefined;
      const entry = {
        studentId,
        date,
        status,
        arrivalTime,
        markedBy: marker,
        sharedWithParent: idx >= 0 ? prev.attendance[idx].sharedWithParent && status === 'absent' : false,
        sharedAt: idx >= 0 && status === 'absent' ? prev.attendance[idx].sharedAt : undefined,
      };
      const next = [...prev.attendance];
      if (idx >= 0) next[idx] = entry;
      else next.push(entry);
      return { ...prev, attendance: next };
    });
  }, []);

  const markBatchAllPresent = useCallback((batchId: string | 'all', date: string) => {
    const time = nowTime12();
    setState((prev) => {
      const targetIds = new Set(
        prev.students.filter((s) => batchId === 'all' || s.batchId === batchId).map((s) => s.id)
      );
      const marker = prev.activeRole === 'admin' ? 'Admin' : 'Ashish Rathi';
      const map = new Map(prev.attendance.map((a) => [`${a.date}:${a.studentId}`, a]));
      targetIds.forEach((sid) => {
        const key = `${date}:${sid}`;
        const prevEntry = map.get(key);
        map.set(key, {
          studentId: sid,
          date,
          status: 'present',
          arrivalTime: prevEntry?.arrivalTime || time,
          markedBy: marker,
          sharedWithParent: false,
        });
      });
      return { ...prev, attendance: Array.from(map.values()) };
    });
    toast.success('All listed students marked Present with arrival time.');
  }, []);

  const shareAbsenteesWithParents = useCallback((date: string, studentIds: string[]): string => {
    let summary = '';
    setState((prev) => {
      const stamp = nowTime12();
      const targets = prev.students.filter((s) => studentIds.includes(s.id));
      const newAlerts = targets.map((stu) => {
        const batch = prev.batches.find((b) => b.id === stu.batchId);
        const msg = `Namaste ${stu.parentName} ji, your ward ${stu.fullName} (${batch?.name || ''}, Roll #${stu.rollNo}) was marked ABSENT on ${date}. Kindly let us know if everything is well. Regards, B.S. Academy, Sector 7, Karnal.`;
        return {
          id: uid('tal'),
          studentId: stu.id,
          parentName: stu.parentName,
          parentPhone: stu.parentPhone,
          type: 'absence' as const,
          message: msg,
          sentAt: `${date} ${stamp}`,
          channel: 'WhatsApp (Demo)' as const,
        };
      });
      summary = newAlerts.map((a) => `• ${a.parentName} (${a.parentPhone}): ${a.message}`).join('\n\n');
      const idSet = new Set(studentIds);
      return {
        ...prev,
        attendance: prev.attendance.map((a) =>
          a.date === date && idSet.has(a.studentId)
            ? { ...a, sharedWithParent: true, sharedAt: `${date} ${stamp}` }
            : a
        ),
        alerts: [...newAlerts, ...prev.alerts],
      };
    });
    toast.success(`Absentee details shared (simulated) with ${studentIds.length} parent(s).`);
    return summary;
  }, []);

  const recordFeePayment = useCallback((studentId: string, amount: number, mode: 'UPI (Demo)' | 'Cash' | 'Cheque'): TmsStudent | null => {
    let updated: TmsStudent | null = null;
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      if (!stu) return prev;
      const due = Math.max(0, stu.monthlyFee - stu.feePaid);
      const amt = Math.min(amount, due > 0 ? due : stu.monthlyFee);
      const newPaid = Math.min(stu.monthlyFee, stu.feePaid + amt);
      const newStatus = newPaid >= stu.monthlyFee ? 'paid' : newPaid > 0 ? 'partial' : stu.feeStatus;
      const receiptNo = stu.receiptNo || `BSA-T-${3100 + prev.alerts.length}`;
      const nextStu: TmsStudent = {
        ...stu,
        feePaid: newPaid,
        feeStatus: newStatus,
        lastPaidDate: TMS_TODAY,
        lastPaymentMode: mode,
        receiptNo,
      };
      updated = nextStu;
      const alert = {
        id: uid('tal'),
        studentId: stu.id,
        parentName: stu.parentName,
        parentPhone: stu.parentPhone,
        type: 'fee' as const,
        message: `Thank you! Received ${formatINR(amt)} (${mode}) for ${stu.fullName}'s December tuition fee. Receipt: ${receiptNo}. [DEMO RECEIPT — no real money transferred]`,
        sentAt: `${TMS_TODAY} ${nowTime12()}`,
        channel: 'WhatsApp (Demo)' as const,
      };
      return {
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? nextStu : s)),
        alerts: [alert, ...prev.alerts],
      };
    });
    if (updated) toast.success(`Fee recorded! Receipt generated (Demo).`);
    return updated;
  }, []);

  const sendFeeReminder = useCallback((studentId: string): string => {
    let msgOut = '';
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      if (!stu) return prev;
      const bal = Math.max(0, stu.monthlyFee - stu.feePaid);
      msgOut = `Namaste ${stu.parentName} ji, gentle reminder from B.S. Academy (Sector 7, Karnal): ${stu.fullName}'s December tuition fee balance of ${formatINR(bal)} is pending (due ${stu.feeDueDate}). Kindly pay at your convenience via cash/UPI at the centre. Thank you for your continued support.`;
      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, remindersSent: s.remindersSent + 1 } : s
        ),
        alerts: [
          {
            id: uid('tal'),
            studentId: stu.id,
            parentName: stu.parentName,
            parentPhone: stu.parentPhone,
            type: 'fee' as const,
            message: msgOut,
            sentAt: `${TMS_TODAY} ${nowTime12()}`,
            channel: 'WhatsApp (Demo)' as const,
          },
          ...prev.alerts,
        ],
      };
    });
    toast.success('Polite fee reminder queued (simulated).');
    return msgOut;
  }, []);

  const addStudent = useCallback((payload: {
    fullName: string; batchId: string; parentName: string; parentPhone: string; monthlyFee: number;
  }) => {
    setState((prev) => {
      const batch = prev.batches.find((b) => b.id === payload.batchId) || prev.batches[0];
      const nextRoll = prev.students.filter((s) => s.batchId === batch.id).length + 1;
      const newId = uid('tms-stu');
      const stu: TmsStudent = {
        id: newId,
        rollNo: nextRoll,
        admissionNo: `BSA-${batch.code.replace('-', '')}-${String(nextRoll).padStart(3, '0')}`,
        fullName: payload.fullName.trim(),
        email: `${payload.fullName.toLowerCase().replace(/\s+/g, '.')}@student.bsacademy.edu.in`,
        classLevel: batch.classLevel,
        batchId: batch.id,
        parentName: payload.parentName.trim(),
        parentPhone: payload.parentPhone.trim(),
        parentEmail: `${payload.parentName.toLowerCase().replace(/\s+/g, '.')}@parent.local`,
        monthlyFee: payload.monthlyFee,
        feePaid: 0,
        feeStatus: 'pending',
        feeDueDate: '2026-12-31',
        remindersSent: 0,
      };
      return {
        ...prev,
        students: [stu, ...prev.students],
        attendance: [
          ...prev.attendance,
          { studentId: newId, date: TMS_TODAY, status: 'present', arrivalTime: nowTime12(), markedBy: 'Admin', sharedWithParent: false },
        ],
      };
    });
    toast.success(`${payload.fullName} added to TMS batch.`);
  }, []);

  const addHomework = useCallback((payload: {
    title: string; subject: string; batchId: string; dueDate: string; instructions: string; attachment?: string;
  }) => {
    setState((prev) => ({
      ...prev,
      homework: [
        {
          id: uid('tms-hw'),
          ...payload,
          teacherName: prev.activeRole === 'admin' ? 'Admin' : 'Ashish Rathi',
          createdAt: TMS_TODAY,
        },
        ...prev.homework,
      ],
    }));
    toast.success('Homework assigned to batch.');
  }, []);

  const submitHomework = useCallback((homeworkId: string, studentId: string, answerNote: string) => {
    setState((prev) => ({
      ...prev,
      submissions: [
        ...prev.submissions.filter((s) => !(s.homeworkId === homeworkId && s.studentId === studentId)),
        { homeworkId, studentId, submitted: true, answerNote, submittedAt: `${TMS_TODAY} ${nowTime12()}` },
      ],
    }));
    toast.success('Homework submitted.');
  }, []);

  const saveResult = useCallback((payload: {
    testTitle: string; subject: string; batchId: string; maxMarks: number; marks: Record<string, number>;
  }) => {
    setState((prev) => ({
      ...prev,
      results: [
        { id: uid('tms-res'), ...payload, date: TMS_TODAY, published: true },
        ...prev.results,
      ],
    }));
    toast.success('Test marks published to Student & Parent portals.');
  }, []);

  const addMediaItem = useCallback((payload: Omit<TmsMediaItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      media: [{ id: uid('tms-m'), ...payload }, ...prev.media],
    }));
    toast.success(`${payload.kind === 'live' ? 'Live class' : payload.kind === 'recording' ? 'Missed-class video' : 'Notes PDF'} added.`);
  }, []);

  const addNotice = useCallback((payload: {
    title: string; body: string; audience: TmsNotice['audience'];
  }) => {
    setState((prev) => ({
      ...prev,
      notices: [
        {
          id: uid('tms-n'),
          ...payload,
          authorName: prev.activeRole === 'admin' ? 'B.S. Academy Admin' : 'Ashish Rathi',
          authorRole: prev.activeRole === 'admin' ? 'admin' : 'teacher',
          createdAt: `${TMS_TODAY} ${nowTime12()}`,
        },
        ...prev.notices,
      ],
    }));
    toast.success('Notice published.');
  }, []);

  const submitParentLeave = useCallback((payload: { studentId: string; fromDate: string; toDate: string; reason: string }) => {
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === payload.studentId);
      if (!stu) return prev;
      return {
        ...prev,
        leaves: [
          {
            id: uid('tms-lv'),
            ...payload,
            parentName: stu.parentName,
            status: 'pending',
            createdAt: TMS_TODAY,
          },
          ...prev.leaves,
        ],
        alerts: [
          {
            id: uid('tal'),
            studentId: stu.id,
            parentName: stu.parentName,
            parentPhone: stu.parentPhone,
            type: 'leave',
            message: `Parent leave request for ${stu.fullName} (${payload.fromDate} to ${payload.toDate}): ${payload.reason}`,
            sentAt: `${TMS_TODAY} ${nowTime12()}`,
            channel: 'In-App',
          },
          ...prev.alerts,
        ],
      };
    });
    toast.success('Leave application sent to Teacher & Admin.');
  }, []);

  const reviewLeave = useCallback((leaveId: string, approve: boolean) => {
    setState((prev) => ({
      ...prev,
      leaves: prev.leaves.map((l) =>
        l.id === leaveId
          ? { ...l, status: approve ? 'approved' : 'rejected', reviewedBy: prev.activeRole === 'admin' ? 'Admin' : 'Ashish Rathi' }
          : l
      ),
    }));
    toast.success(approve ? 'Leave approved.' : 'Leave rejected.');
  }, []);

  const addTimetableSlot = useCallback((payload: Omit<TmsTimetableSlot, 'id' | 'createdBy'>) => {
    setState((prev) => {
      const creator = prev.activeRole === 'admin' ? 'Director' : 'Ashish Rathi';
      const newSlot: TmsTimetableSlot = {
        id: uid('tms-tt'),
        createdBy: creator,
        ...payload,
      };
      const batch = prev.batches.find((b) => b.id === payload.batchId);
      const isExtra = payload.kind === 'extra';
      const targetStudents =
        payload.targetScope === 'individual' && payload.targetStudentIds?.length
          ? prev.students.filter((s) => payload.targetStudentIds!.includes(s.id))
          : prev.students.filter((s) => s.batchId === payload.batchId);

      const newAlerts = targetStudents.slice(0, payload.targetScope === 'individual' ? 25 : 4).map((stu) => ({
        id: uid('tal'),
        studentId: stu.id,
        parentName: stu.parentName,
        parentPhone: stu.parentPhone,
        type: 'schedule' as const,
        message: `${isExtra ? 'Extra Class' : 'Class Update'}: ${payload.subject} by ${payload.teacher} on ${payload.date || 'Weekly schedule'} (${payload.startTime} – ${payload.endTime}, ${payload.room}).${payload.note ? ` Note: ${payload.note}` : ''}`,
        sentAt: `${TMS_TODAY} ${nowTime12()}`,
        channel: 'WhatsApp (Demo)' as const,
      }));

      const noticeTitle = isExtra
        ? payload.targetScope === 'individual'
          ? `Personal Extra Class — ${payload.subject}`
          : `Extra Class — ${batch?.code || ''} ${payload.subject}`
        : `Timetable Updated — ${batch?.code || ''} ${payload.subject}`;

      const noticeBody = `${payload.subject} with ${payload.teacher} scheduled on ${payload.date || 'weekly timetable'} from ${payload.startTime} to ${payload.endTime} (${payload.room}).${payload.note ? ` ${payload.note}` : ''}`;

      return {
        ...prev,
        timetable: [newSlot, ...prev.timetable],
        alerts: [...newAlerts, ...prev.alerts],
        notices:
          payload.targetScope === 'batch'
            ? [
                {
                  id: uid('tms-n'),
                  title: noticeTitle,
                  body: noticeBody,
                  authorName: creator,
                  authorRole: prev.activeRole === 'admin' ? 'admin' : 'teacher',
                  audience: (payload.batchId as TmsNotice['audience']) || 'all',
                  createdAt: `${TMS_TODAY} ${nowTime12()}`,
                },
                ...prev.notices,
              ]
            : prev.notices,
      };
    });
    toast.success(
      payload.targetScope === 'individual'
        ? `Extra class sent to ${payload.targetStudentIds?.length || 1} student(s) & parent(s).`
        : 'Timetable updated & notification sent to batch and parents.'
    );
  }, []);

  const rescheduleSlot = useCallback(
    (
      slotId: string,
      payload: { date: string; startTime: string; endTime: string; room: string; teacher: string; note?: string; cancel?: boolean }
    ) => {
      setState((prev) => {
        const orig = prev.timetable.find((s) => s.id === slotId);
        if (!orig) return prev;
        const creator = prev.activeRole === 'admin' ? 'Director' : 'Ashish Rathi';
        const overrideSlot: TmsTimetableSlot = {
          id: uid('tms-ovr'),
          batchId: orig.batchId,
          targetScope: orig.targetScope,
          targetStudentIds: orig.targetStudentIds,
          date: payload.date,
          startTime: payload.startTime,
          endTime: payload.endTime,
          subject: orig.subject,
          teacher: payload.teacher,
          room: payload.room,
          topic: orig.topic,
          kind: payload.cancel ? 'cancelled' : 'rescheduled',
          originalTime: `${orig.startTime} – ${orig.endTime}`,
          note: payload.note,
          createdBy: creator,
        };
        const batchStudents = prev.students.filter((s) => s.batchId === orig.batchId);
        const newAlerts = batchStudents.slice(0, 4).map((stu) => ({
          id: uid('tal'),
          studentId: stu.id,
          parentName: stu.parentName,
          parentPhone: stu.parentPhone,
          type: 'schedule' as const,
          message: payload.cancel
            ? `${orig.subject} class on ${payload.date} (${orig.startTime}) has been CANCELLED.${payload.note ? ` Reason: ${payload.note}` : ''}`
            : `${orig.subject} class on ${payload.date} moved from ${orig.startTime}–${orig.endTime} to ${payload.startTime}–${payload.endTime} (${payload.room}, ${payload.teacher}).`,
          sentAt: `${TMS_TODAY} ${nowTime12()}`,
          channel: 'WhatsApp (Demo)' as const,
        }));
        const batch = prev.batches.find((b) => b.id === orig.batchId);
        return {
          ...prev,
          timetable: [overrideSlot, ...prev.timetable],
          alerts: [...newAlerts, ...prev.alerts],
          notices: [
            {
              id: uid('tms-n'),
              title: payload.cancel
                ? `Class Cancelled — ${batch?.code || ''} ${orig.subject}`
                : `Class Rescheduled — ${batch?.code || ''} ${orig.subject}`,
              body: payload.cancel
                ? `On ${payload.date}, ${orig.subject} (${orig.startTime}) is cancelled.${payload.note ? ` ${payload.note}` : ''}`
                : `On ${payload.date}, ${orig.subject} moved to ${payload.startTime} – ${payload.endTime} in ${payload.room} with ${payload.teacher}.`,
              authorName: creator,
              authorRole: prev.activeRole === 'admin' ? 'admin' : 'teacher',
              audience: (orig.batchId as TmsNotice['audience']) || 'all',
              createdAt: `${TMS_TODAY} ${nowTime12()}`,
            },
            ...prev.notices,
          ],
        };
      });
      toast.success(payload.cancel ? 'Class marked cancelled & notified.' : 'Class rescheduled & notified.');
    },
    []
  );

  const deleteTimetableSlot = useCallback((slotId: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((s) => s.id !== slotId),
    }));
    toast.success('Class removed from timetable.');
  }, []);

  const value = useMemo(
    () => ({
      state, setRole, resetTms, markAttendance, markBatchAllPresent, shareAbsenteesWithParents,
      recordFeePayment, sendFeeReminder, addStudent, addHomework, submitHomework,
      saveResult, addMediaItem, addNotice, submitParentLeave, reviewLeave,
      addTimetableSlot, rescheduleSlot, deleteTimetableSlot,
    }),
    [
      state, setRole, resetTms, markAttendance, markBatchAllPresent, shareAbsenteesWithParents,
      recordFeePayment, sendFeeReminder, addStudent, addHomework, submitHomework,
      saveResult, addMediaItem, addNotice, submitParentLeave, reviewLeave,
      addTimetableSlot, rescheduleSlot, deleteTimetableSlot,
    ]
  );

  return <TmsContext.Provider value={value}>{children}</TmsContext.Provider>;
};

export function useTms() {
  const ctx = useContext(TmsContext);
  if (!ctx) throw new Error('useTms must be used inside TmsProvider');
  return ctx;
}
