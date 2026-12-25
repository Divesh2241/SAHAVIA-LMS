import React, { useState } from 'react';
import { Megaphone, RefreshCw, Send } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Select, Switch, Tabs, Textarea } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { formatRelativeTime } from '@/lib/utils';

export const CommunicationPage: React.FC = () => {
  const { state, createAnnouncement, toggleTemplateEnabled, retryNotification } = useApp();
  const [tab, setTab] = useState('broadcast');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<'all' | 'teachers' | 'students' | 'parents' | 'batch'>('all');
  const [targetBatchId, setTargetBatchId] = useState('batch-12-com');
  const [priority, setPriority] = useState<'normal' | 'important' | 'urgent'>('important');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    createAnnouncement({
      title: title.trim(),
      body: body.trim(),
      audience,
      targetBatchId: audience === 'batch' ? targetBatchId : undefined,
      priority,
      authorName: state.session?.name || 'Director',
      authorRole: 'admin',
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Communication Centre · Omnichannel Engine"
        title="Announcements, Templates & Delivery Logs"
        description="WhatsApp Business, SMS, Email & Push adapters are pre-wired and simulated locally inside Demo Mode."
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'broadcast', label: 'Broadcast Announcement', count: state.announcements.length },
          { key: 'templates', label: 'Automation Templates', count: state.notificationTemplates.length },
          { key: 'logs', label: 'Delivery Logs', count: state.notifications.length },
        ]}
      />

      {tab === 'broadcast' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5">
            <CardHeader><CardTitle>Compose Broadcast</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={submit} className="space-y-3.5">
                <div><Label>Announcement Title</Label><Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Winter Timing Adjustment" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Audience</Label>
                    <Select value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)}>
                      <option value="all">All Roles</option>
                      <option value="parents">Parents Only</option>
                      <option value="students">Students Only</option>
                      <option value="teachers">Teachers Only</option>
                      <option value="batch">Specific Batch</option>
                    </Select>
                  </div>
                  <div>
                    <Label>Priority</Label>
                    <Select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
                      <option value="normal">Normal</option>
                      <option value="important">Important</option>
                      <option value="urgent">Urgent (SMS Sim)</option>
                    </Select>
                  </div>
                </div>
                {audience === 'batch' && (
                  <div>
                    <Label>Target Batch</Label>
                    <Select value={targetBatchId} onChange={(e) => setTargetBatchId(e.target.value)}>
                      {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </Select>
                  </div>
                )}
                <div><Label>Message Body</Label><Textarea required value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write clear, polite communication..." /></div>
                <Button type="submit" className="w-full"><Send className="h-3.5 w-3.5" /> Broadcast Notice</Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            {state.announcements.map((a) => (
              <Card key={a.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Megaphone className="h-4 w-4 text-burgundy" />
                    <h3 className="text-sm font-semibold">{a.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone={a.priority === 'urgent' ? 'danger' : a.priority === 'important' ? 'gold' : 'neutral'}>{a.priority}</Badge>
                    <Badge tone="navy">{a.audience}</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{a.body}</p>
                <div className="text-[11px] text-muted-foreground pt-1 flex justify-between">
                  <span>By {a.authorName}</span>
                  <span>{formatRelativeTime(a.createdAt)}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid md:grid-cols-2 gap-4">
          {state.notificationTemplates.map((tpl) => (
            <Card key={tpl.id} className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">{tpl.label}</div>
                  <Badge tone="navy" className="mt-1">{tpl.channel.toUpperCase()} · Simulated</Badge>
                </div>
                <Switch checked={tpl.enabled} onChange={() => toggleTemplateEnabled(tpl.id)} label={tpl.label} />
              </div>
              <div className="rounded bg-surface-muted/60 border border-border p-3 text-muted-foreground leading-relaxed">
                {tpl.body}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-surface-muted/70 border-b border-border text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4">Notification</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Channel</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Sent</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.notifications.slice(0, 50).map((n) => (
                  <tr key={n.id} className="hover:bg-surface-muted/40">
                    <td className="py-3 px-4">
                      <div className="font-medium text-foreground">{n.title}</div>
                      <div className="text-[11px] text-muted-foreground truncate max-w-md">{n.message}</div>
                    </td>
                    <td className="py-3 px-4 capitalize">{n.recipientRole}</td>
                    <td className="py-3 px-4"><Badge tone="neutral">{n.channel.toUpperCase()}</Badge></td>
                    <td className="py-3 px-4"><Badge tone={n.deliveryStatus === 'failed' ? 'danger' : 'success'}>{n.deliveryStatus}</Badge></td>
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{formatRelativeTime(n.createdAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => retryNotification(n.id)}>
                        <RefreshCw className="h-3 w-3" /> Resend
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
