import React, { useState } from 'react';
import { Database, IdCard, Moon, RotateCcw, ShieldCheck, Sun } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DigitalIdModal } from '@/components/shared/DigitalIdModal';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Select, Switch } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { INTEGRATION_STATUS } from '@/lib/supabase';
import { NotificationChannel } from '@/types/domain';

export const ProfileSettingsPage: React.FC = () => {
  const { state, toggleDarkMode, resetDemoData, updateParentChannel } = useApp();
  const session = state.session;
  const [idOpen, setIdOpen] = useState(false);

  if (!session) return null;

  const parentRecord = session.role === 'parent' ? state.parents.find((p) => p.id === session.userId) : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account & System Preferences"
        title="Profile & Settings"
        description="Manage appearance, notification preferences, digital ID card, and integration readiness status."
      />

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader><CardTitle>Account Summary</CardTitle><Badge tone="navy" className="capitalize">{session.role}</Badge></CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div><span className="text-muted-foreground">Name:</span> <strong>{session.name}</strong></div>
            <div><span className="text-muted-foreground">Email:</span> {session.email}</div>
            <div><span className="text-muted-foreground">Role Context:</span> {session.subtitle}</div>
            <div className="pt-2 flex items-center justify-between border-t border-border">
              <div className="flex items-center gap-2 font-medium">
                {state.darkMode ? <Moon className="h-4 w-4 text-gold" /> : <Sun className="h-4 w-4 text-gold-600" />}
                <span>Dark Mode Appearance</span>
              </div>
              <Switch checked={state.darkMode} onChange={toggleDarkMode} label="Dark Mode" />
            </div>
            {session.role === 'student' && (
              <Button variant="outline" size="sm" onClick={() => setIdOpen(true)}>
                <IdCard className="h-4 w-4" /> Open Digital Student ID
              </Button>
            )}
          </CardContent>
        </Card>

        {parentRecord ? (
          <Card>
            <CardHeader><CardTitle>Parent Notification Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <div className="font-medium mb-1.5">Preferred Alert Channel</div>
                <Select
                  value={parentRecord.preferredChannel}
                  onChange={(e) => updateParentChannel(parentRecord.id, e.target.value as NotificationChannel, parentRecord.dndEnabled)}
                >
                  <option value="whatsapp">WhatsApp Business (Simulated)</option>
                  <option value="sms">SMS (Simulated)</option>
                  <option value="email">Email (Simulated)</option>
                  <option value="in_app">In-App Only</option>
                </Select>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div>
                  <div className="font-medium">Quiet Hours / DND</div>
                  <div className="text-[11px] text-muted-foreground">Pause non-urgent reminders after 9:00 PM</div>
                </div>
                <Switch
                  checked={parentRecord.dndEnabled}
                  onChange={(v) => updateParentChannel(parentRecord.id, parentRecord.preferredChannel, v)}
                  label="Quiet Hours"
                />
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader><div className="flex items-center gap-2"><Database className="h-4 w-4 text-navy dark:text-gold" /><CardTitle>Backend & Integration Readiness</CardTitle></div></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {Object.entries(INTEGRATION_STATUS).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2 py-1 border-b border-border/60 last:border-0">
                  <span className="capitalize font-medium text-muted-foreground">{k}</span>
                  <span className="text-right font-medium text-foreground">{v}</span>
                </div>
              ))}
              <div className="pt-3 flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Schema in /supabase/schema.sql</span>
                <Button variant="danger" size="sm" onClick={resetDemoData}>
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {session.role === 'student' && (
        <DigitalIdModal open={idOpen} onClose={() => setIdOpen(false)} studentId={session.userId} />
      )}
    </div>
  );
};
