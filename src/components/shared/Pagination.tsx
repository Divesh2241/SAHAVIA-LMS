import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui';

export const Pagination: React.FC<{
  total: number;
  page: number;
  pageSize: number;
  showAll: boolean;
  onPageChange: (page: number) => void;
  onToggleShowAll: () => void;
}> = ({ total, page, pageSize, showAll, onPageChange, onToggleShowAll }) => {
  if (total <= pageSize && !showAll) return null;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = showAll ? 1 : (safePage - 1) * pageSize + 1;
  const end = showAll ? total : Math.min(total, safePage * pageSize);

  return (
    <div className="px-4 sm:px-6 py-3 border-t border-border bg-surface-muted/25 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
      <span className="text-muted-foreground tabular-nums">
        Showing <strong className="text-foreground">{start}–{end}</strong> of <strong className="text-foreground">{total}</strong>
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" className="h-7 px-2.5 text-[12px]" onClick={onToggleShowAll}>
          {showAll ? `Paginate (${pageSize}/pg)` : 'Show All'}
        </Button>
        {!showAll && (
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-7 w-7 p-0"
              disabled={safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-2 text-[12px] font-medium tabular-nums text-foreground">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-7 w-7 p-0"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(safePage + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
