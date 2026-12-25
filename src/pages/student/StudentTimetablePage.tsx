import React from 'react';
import { Bell, Radio } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Card } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { DAY_NAMES, formatTime12 } from '@/lib/utils';

export const StudentTimetablePage: React.FC = () => {
  const { state } = useApp();
  const stuId = state.session?.userId || 'stu-12com-18';
  const student = state.students.find((s) => s.id === stuId) || state.students[0];
  const batch = state.batches.find((b) => b.id === student.batchId);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${batch?.name || ''} · Weekly Schedule`}
        title="My Timetable"
        description="Live-synced weekly classes. Any schedule update pushed by the academy appears immediately."
      />
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {([1, 2, 3, 4, 5, 6] as const).map((dow) => {
          const slots = state.timetable
            .filter((s) => s.batchId === student.batchId && s.dayOfWeek === dow)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          return (
            <Card key={dow} className={dow === 6 ? 'border-navy/40 dark:border-gold/50' : ''}>
              <div className={`px-4 py-3 border-b border-border flex justify-between items-center ${dow === 6 ? 'bg-navy-50/70 dark:bg-gold/10' : 'bg-surface-muted/40'}`}>
                <span className="font-semibold text-sm">{DAY_NAMES[dow]}</span>
                {dow === 6 && <Badge tone="gold">Today</Badge>}
              </div>
              <div className="p-3 space-y-2.5 text-xs">
                {slots.map((slot) => {
                  const sub = state.subjects.find((s) => s.id === slot.subjectId);
                  const teacher = state.teachers.find((t) => t.id === slot.teacherId);
                  return (
                    <div key={slot.id} className="p-3 rounded-md border border-border space-y-1">
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold">{sub?.name}</span>
                        {slot.isLiveEnabled && <Badge tone="danger" className="text-[9px]"><Radio className="h-2.5 w-2.5" /> Live</Badge>}
                      </div>
                      <div className="text-muted-foreground">{teacher?.fullName} · {slot.room}</div>
                      <div className="font-mono text-navy dark:text-gold font-medium">{formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}</div>
                      {slot.rescheduledNote && (
                        <div className="text-[10px] text-amber-800 bg-amber-50 rounded px-2 py-1 flex items-center gap-1">
                          <Bell className="h-3 w-3" /> {slot.rescheduledNote}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
