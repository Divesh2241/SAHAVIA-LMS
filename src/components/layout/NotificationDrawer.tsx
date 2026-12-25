import React from 'react';
import { Bell, CheckCheck, RefreshCw, X } from 'lucide-react';
import { Badge, Button, EmptyState } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatRelativeTime } from '@/lib/utils';

export const NotificationDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { getVisibleNotifications, markNotificationRead, markAllNotificationsRead, retryNotification } = useApp();
  const notifs = getVisibleNotifications();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/40 backdrop-blur-[1px]" onClick={onClose}>
      <div
        className="w-full max-w-md bg-surface border-l border-border h-full flex flex-col shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">Notifications Centre</h3>
            <p className="text-[11px] text-muted-foreground">All external SMS/WhatsApp alerts simulated in Demo Mode</p>
          </div>
          <div className="flex items-center gap-1">
            {notifs.some((n) => !n.isRead) && (
              <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
                <CheckCheck className="h-3.5 w-3.5" /> Read all
              </Button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-md text-muted-foreground hover:bg-surface-muted">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border">
          {notifs.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title="All caught up"
              description="No notifications for this account yet."
            />
          ) : (
            notifs.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`p-4 cursor-pointer transition-colors hover:bg-surface-muted/60 ${
                  n.isRead ? 'opacity-75' : 'bg-gold-50/40 dark:bg-gold/5'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge tone={n.category === 'attendance' ? 'danger' : n.category === 'fees' ? 'gold' : n.category === 'exam' ? 'navy' : 'info'}>
                      {n.category}
                    </Badge>
                    <Badge tone="neutral">{n.channel.toUpperCase()}</Badge>
                    <Badge tone={n.deliveryStatus === 'failed' ? 'danger' : 'success'}>
                      {n.deliveryStatus}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">{formatRelativeTime(n.createdAt)}</span>
                </div>
                <div className="text-sm font-medium text-foreground mt-2 flex items-center gap-2">
                  {!n.isRead && <span className="h-1.5 w-1.5 rounded-full bg-burgundy shrink-0" />}
                  <span>{n.title}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 whitespace-pre-line leading-relaxed">{n.message}</p>
                {n.deliveryStatus === 'failed' && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      retryNotification(n.id);
                    }}
                  >
                    <RefreshCw className="h-3 w-3" /> Retry
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
