import React from 'react';
import { Badge } from '@/components/ui';
import { AttendanceStatus, FeeStatus, SubmissionStatus } from '@/types/domain';

export const AttendanceBadge: React.FC<{ status: AttendanceStatus }> = ({ status }) => {
  const map: Record<AttendanceStatus, { label: string; tone: 'success' | 'danger' | 'warning' | 'info' }> = {
    present: { label: 'Present', tone: 'success' },
    absent: { label: 'Absent', tone: 'danger' },
    late: { label: 'Late', tone: 'warning' },
    leave: { label: 'On Leave', tone: 'info' },
  };
  return <Badge tone={map[status].tone}>{map[status].label}</Badge>;
};

export const FeeBadge: React.FC<{ status: FeeStatus }> = ({ status }) => {
  const map: Record<FeeStatus, { label: string; tone: 'success' | 'warning' | 'info' | 'danger' }> = {
    paid: { label: 'Paid', tone: 'success' },
    partial: { label: 'Partial', tone: 'warning' },
    pending: { label: 'Pending', tone: 'info' },
    overdue: { label: 'Overdue', tone: 'danger' },
  };
  return <Badge tone={map[status].tone}>{map[status].label}</Badge>;
};

export const SubmissionBadge: React.FC<{ status: SubmissionStatus }> = ({ status }) => {
  const map: Record<SubmissionStatus, { label: string; tone: 'neutral' | 'info' | 'warning' | 'success' | 'burgundy' }> = {
    pending: { label: 'Pending', tone: 'warning' },
    submitted: { label: 'Submitted', tone: 'info' },
    late: { label: 'Late', tone: 'burgundy' },
    evaluated: { label: 'Evaluated', tone: 'success' },
    returned: { label: 'Returned', tone: 'burgundy' },
  };
  return <Badge tone={map[status].tone}>{map[status].label}</Badge>;
};
