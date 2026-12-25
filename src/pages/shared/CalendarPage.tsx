import React from 'react';
import { CalendarDays } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Card } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatDateShort } from '@/lib/utils';

export const CalendarPage: React.FC = () => {
  const { state } = useApp();
  const toneMap = {
    exam: 'danger' as const,
    holiday: 'success' as const,
    ptm: 'burgundy' as const,
    deadline: 'gold' as const,
    event: 'navy' as const,
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Academic Year 2026–27"
        title="Academic Calendar"
        description="Upcoming examinations, PTMs, fee installment dates, holidays, and counselling workshops."
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.calendarEvents.map((ev) => (
          <Card key={ev.id} className="p-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 text-navy dark:text-gold font-mono font-semibold">
                <CalendarDays className="h-4 w-4" />
                {formatDateShort(ev.date)}
              </div>
              <Badge tone={toneMap[ev.type]}>{ev.type}</Badge>
            </div>
            <h3 className="text-sm font-semibold text-foreground">{ev.title}</h3>
            <p className="text-muted-foreground leading-relaxed">{ev.description}</p>
            <div className="pt-1 border-t border-border text-[11px] font-medium text-burgundy">{ev.batchLabel}</div>
          </Card>
        ))}
      </div>
    </div>
  );
};
