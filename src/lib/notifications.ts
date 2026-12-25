export const POLITE_TEMPLATES = {
  absenceAlert: (params: {
    studentName: string;
    subjectName: string;
    batchName: string;
    date: string;
    status: 'absent' | 'late';
  }) => {
    if (params.status === 'late') {
      return `Dear Parent, we would like to inform you that your ward ${params.studentName} (${params.batchName}) arrived late for today's ${params.subjectName} class on ${params.date}. Kindly ensure punctual arrival. Regards, B.S. Academy.`;
    }
    return `Dear Parent, we would like to inform you that your ward was marked absent from today's scheduled class. We hope everything is well. Kindly contact the academy if you need any assistance. Regards, B.S. Academy.\n\nStudent: ${params.studentName} · ${params.batchName} · ${params.subjectName} (${params.date})`;
  },

  feeReminder: (params: {
    studentName: string;
    invoiceNo: string;
    balanceLabel: string;
    dueDate: string;
  }) =>
    `Dear Parent, this is a gentle reminder that the fee installment for your ward is approaching its due date. Kindly complete the payment at your convenience. Please contact our office if you require any assistance. Thank you for your continued support.\n\nStudent: ${params.studentName} · Invoice ${params.invoiceNo} · Due: ${params.balanceLabel} by ${params.dueDate}`,

  feeReceipt: (params: {
    studentName: string;
    receiptNo: string;
    amountLabel: string;
    mode: string;
  }) =>
    `Dear Parent, thank you for your payment of ${params.amountLabel} via ${params.mode} for ${params.studentName}. Receipt No: ${params.receiptNo} has been generated and is now available in your Parent Portal. [DEMO TRANSACTION — no real money transferred]. Regards, B.S. Academy.`,

  examPublished: (params: { examTitle: string; batchName: string; subjectName: string }) =>
    `Dear Parent & Student, results for ${params.examTitle} (${params.subjectName} · ${params.batchName}) have been published. Please view the detailed report card and teacher remarks in the portal. Regards, B.S. Academy.`,

  homeworkAssigned: (params: { title: string; subjectName: string; dueDate: string }) =>
    `New assignment posted: "${params.title}" in ${params.subjectName}. Submission deadline: ${params.dueDate}. Please check instructions and attachments in the Assignments tab.`,

  timetableChange: (params: {
    batchName: string;
    subjectName: string;
    newTime: string;
    newRoom: string;
    note?: string;
  }) =>
    `Schedule update for ${params.batchName}: ${params.subjectName} has been updated to ${params.newTime} in ${params.newRoom}.${params.note ? ` Note: ${params.note}` : ''} Please check your updated timetable. Regards, B.S. Academy.`,

  recordingUploaded: (params: { title: string; subjectName: string; chapter: string }) =>
    `Catch-up lecture available: "${params.title}" (${params.subjectName} — ${params.chapter}). Students who missed the session can watch the recording and complete the revision quiz in Catch Up Learning.`,
};
