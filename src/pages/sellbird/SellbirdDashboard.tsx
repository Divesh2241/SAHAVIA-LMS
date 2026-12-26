import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Mail,
  MapPin,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Target,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LedgerTooltip } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Select, Tabs, Textarea } from '@/components/ui';
import {
  INITIAL_SELLBIRD_LEADS,
  SELLBIRD_SKIP_LIST,
  SELLBIRD_TEAM,
  SellbirdLead,
  SellbirdPriority,
  SellbirdStatus,
  SellbirdVertical,
} from '@/data/sellbirdLeads';
import { cn, formatINR, uid } from '@/lib/utils';
import { toast } from 'sonner';

const STORAGE_KEY = 'sahavia_sellbird_crm_v1';

interface TeamNotifLog {
  id: string;
  leadId: string;
  leadName: string;
  channel: 'Gmail Web' | 'Mail App' | 'WhatsApp Copy' | 'Team Alert Log';
  ccRecipients: string[];
  toEmail: string;
  subject: string;
  createdAt: string;
}

interface SellbirdStore {
  leads: SellbirdLead[];
  logs: TeamNotifLog[];
  notifySuryansh: boolean;
  notifyRudra: boolean;
  ccDivesh: boolean;
}

function loadStore(): SellbirdStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SellbirdStore;
      if (parsed && Array.isArray(parsed.leads) && parsed.leads.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seeded leads
  }
  return {
    leads: INITIAL_SELLBIRD_LEADS,
    logs: [
      {
        id: 'sb-log-seed-1',
        leadId: 'SHV-004',
        leadName: 'Minocha Dental & Implant Clinic',
        channel: 'Team Alert Log',
        ccRecipients: ['suryanshthakurwk@gmail.com', 'work.rudramehla@gmail.com'],
        toEmail: '(pending client email lookup)',
        subject: 'Top Karnal Hot Lead — Est. 1980 clinic stuck on free grexa.site',
        createdAt: '26 Dec, 06:15 PM',
      },
    ],
    notifySuryansh: true,
    notifyRudra: true,
    ccDivesh: true,
  };
}

function nowLabel(): string {
  return new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const SellbirdDashboard: React.FC = () => {
  const [store, setStore] = useState<SellbirdStore>(loadStore);
  const [tab, setTab] = useState<'leads' | 'team' | 'skip'>('leads');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState<'all' | 'karnal' | 'ncr'>('all');
  const [verticalFilter, setVerticalFilter] = useState<'all' | SellbirdVertical>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | SellbirdPriority>('all');
  const [clusterFilter, setClusterFilter] = useState<string>('all');

  // Lead Audit & Mail Composer modal
  const [selectedLead, setSelectedLead] = useState<SellbirdLead | null>(null);
  const [mailTo, setMailTo] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [leadNotes, setLeadNotes] = useState('');

  // Add Lead modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newVertical, setNewVertical] = useState<SellbirdVertical>('Clinic');
  const [newCity, setNewCity] = useState('Karnal');
  const [newAddress, setNewAddress] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newFootprint, setNewFootprint] = useState('Justdial only');
  const [newGap, setNewGap] = useState('No standalone custom website indexed on Google.');
  const [newPitch, setNewPitch] = useState('Custom booking website + WhatsApp reminders + local SEO.');
  const [newDeal, setNewDeal] = useState(25000);
  const [newPriority, setNewPriority] = useState<SellbirdPriority>('Hot');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }, [store]);

  const activeCcEmails = useMemo(() => {
    const list: string[] = [];
    if (store.notifySuryansh) list.push('suryanshthakurwk@gmail.com');
    if (store.notifyRudra) list.push('work.rudramehla@gmail.com');
    if (store.ccDivesh) list.push('itsdivesh221@gmail.com');
    return list;
  }, [store.notifySuryansh, store.notifyRudra, store.ccDivesh]);

  const openLead = (lead: SellbirdLead) => {
    setSelectedLead(lead);
    setMailTo(lead.emailHint || '');
    setMailSubject(lead.emailSubject);
    setMailBody(lead.emailBody);
    setLeadNotes(lead.notes || '');
  };

  const updateLeadStatus = (id: string, status: SellbirdStatus) => {
    setStore((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, status, lastContact: nowLabel() } : l)),
    }));
    setSelectedLead((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    toast.success(`Status updated to ${status}`);
  };

  const saveLeadNotes = (id: string, notes: string) => {
    setStore((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, notes } : l)),
    }));
    toast.success('Notes saved');
  };

  const logOutreach = (lead: SellbirdLead, channel: TeamNotifLog['channel'], toVal: string, subjectVal: string) => {
    const entry: TeamNotifLog = {
      id: uid('sb-log'),
      leadId: lead.id,
      leadName: lead.name,
      channel,
      ccRecipients: activeCcEmails,
      toEmail: toVal || '(pending lookup)',
      subject: subjectVal,
      createdAt: nowLabel(),
    };
    setStore((prev) => ({
      ...prev,
      logs: [entry, ...prev.logs],
      leads: prev.leads.map((l) =>
        l.id === lead.id && l.status === 'New'
          ? { ...l, status: 'Contacted', lastContact: nowLabel() }
          : l
      ),
    }));
    setSelectedLead((prev) => (prev && prev.id === lead.id && prev.status === 'New' ? { ...prev, status: 'Contacted' } : prev));
    toast.success(`Logged & queued notification for ${activeCcEmails.length} team email(s)`);
  };

  const openGmailCompose = (lead: SellbirdLead) => {
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: mailTo.trim(),
      cc: activeCcEmails.join(','),
      su: mailSubject,
      body: mailBody,
    });
    window.open(`https://mail.google.com/mail/?${params.toString()}`, '_blank', 'noopener,noreferrer');
    logOutreach(lead, 'Gmail Web', mailTo.trim(), mailSubject);
  };

  const openMailto = (lead: SellbirdLead) => {
    const cc = encodeURIComponent(activeCcEmails.join(','));
    const su = encodeURIComponent(mailSubject);
    const body = encodeURIComponent(mailBody);
    window.location.href = `mailto:${encodeURIComponent(mailTo.trim())}?cc=${cc}&subject=${su}&body=${body}`;
    logOutreach(lead, 'Mail App', mailTo.trim(), mailSubject);
  };

  const copyFullEmail = () => {
    const text = `To: ${mailTo || '[client-email]'}\nCC: ${activeCcEmails.join(', ')}\nSubject: ${mailSubject}\n\n${mailBody}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    toast.success('Copied email with CC headers');
  };

  const copyWhatsapp = (lead: SellbirdLead) => {
    navigator.clipboard?.writeText(lead.whatsappDraft).catch(() => {});
    logOutreach(lead, 'WhatsApp Copy', lead.phone, `WhatsApp pitch · ${lead.name}`);
  };

  const exportCsv = () => {
    const cols = ['ID', 'Business', 'Contact', 'Vertical', 'City', 'Cluster', 'Phone', 'Footprint', 'Gap', 'Priority', 'Est Deal INR', 'Status', 'Pitch', 'CC Team'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = store.leads.map((l) => [
      l.id, l.name, l.contactName, l.vertical, l.city, l.cluster, l.phone,
      l.footprint, l.websiteGap, l.priority, l.estDeal, l.status, l.pitchOffer, activeCcEmails.join('; '),
    ].map(esc).join(','));
    const blob = new Blob([`\uFEFF${cols.join(',')}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Sahavia_Sellbird_Leads_Live.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported live Sellbird CSV');
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStore(loadStore());
    toast.success('Sellbird reset to 26 verified leads');
  };

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.leads.filter((l) => {
      if (cityFilter === 'karnal' && l.city !== 'Karnal') return false;
      if (cityFilter === 'ncr' && l.city === 'Karnal') return false;
      if (verticalFilter !== 'all' && l.vertical !== verticalFilter) return false;
      if (priorityFilter !== 'all' && l.priority !== priorityFilter) return false;
      if (clusterFilter !== 'all' && l.cluster !== clusterFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.footprint.toLowerCase().includes(q) ||
        l.pitchOffer.toLowerCase().includes(q) ||
        l.gaps.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [store.leads, search, cityFilter, verticalFilter, priorityFilter, clusterFilter]);

  const metrics = useMemo(() => {
    const total = store.leads.length;
    const hot = store.leads.filter((l) => l.priority === 'Hot').length;
    const pipeline = store.leads.reduce((a, l) => a + l.estDeal, 0);
    const karnal = store.leads.filter((l) => l.city === 'Karnal').length;
    const ncr = total - karnal;
    const contacted = store.leads.filter((l) => l.status !== 'New').length;
    const won = store.leads.filter((l) => l.status === 'Won').length;
    return { total, hot, pipeline, karnal, ncr, contacted, won };
  }, [store.leads]);

  const clusters = useMemo(() => {
    const map: Record<string, { cluster: string; total: number; hot: number; value: number }> = {};
    store.leads.forEach((l) => {
      if (!map[l.cluster]) map[l.cluster] = { cluster: l.cluster, total: 0, hot: 0, value: 0 };
      map[l.cluster].total++;
      if (l.priority === 'Hot') map[l.cluster].hot++;
      map[l.cluster].value += l.estDeal;
    });
    return Object.values(map).sort((a, b) => b.hot - a.hot || b.value - a.value);
  }, [store.leads]);

  const verticalChart = useMemo(() => {
    const verts: SellbirdVertical[] = ['Clinic', 'Education / TMS', 'Gym / Fitness'];
    return verts.map((v) => ({
      name: v === 'Education / TMS' ? 'Edu / TMS' : v === 'Gym / Fitness' ? 'Gyms' : 'Clinics',
      pipeline: Math.round(store.leads.filter((l) => l.vertical === v).reduce((a, l) => a + l.estDeal, 0) / 1000),
      hot: store.leads.filter((l) => l.vertical === v && l.priority === 'Hot').length,
      warm: store.leads.filter((l) => l.vertical === v && l.priority !== 'Hot').length,
    }));
  }, [store.leads]);

  const clusterChart = clusters.map((c) => ({
    name: c.cluster.replace('Karnal · ', 'K·').replace('NCR · ', '').replace('Delhi · ', 'D·'),
    Hot: c.hot,
    Other: c.total - c.hot,
  }));

  return (
    <div className="min-h-screen bg-[#EFEAE0] text-[#141413] w-full max-w-full overflow-x-clip">
      {/* Luxury Obsidian Command Bar */}
      <header className="obsidian-pass text-white border-b border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E2A27A]">
              <span className="h-1.5 w-1.5 bg-[#C87143]" />
              <span>Sahavia Internal · Sellbird Outbound Radar</span>
            </div>
            <h1 className="font-display text-[24px] sm:text-[30px] font-medium tracking-[-0.03em] leading-tight">
              Hot Client Intelligence &amp; Pitch Desk
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-white/60">
              <span>Lead: <strong className="text-white/90">itsdivesh221@gmail.com</strong></span>
              <span className="opacity-40">·</span>
              <span>CC Notify: <strong className="text-[#E2A27A]">suryanshthakurwk@gmail.com</strong> · <strong className="text-[#E2A27A]">work.rudramehla@gmail.com</strong></span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white/20 text-white hover:bg-white/10"
              onClick={exportCsv}
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white/20 text-white/80 hover:bg-white/10"
              onClick={resetAll}
              title="Reset local CRM changes"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Lead
            </Button>
          </div>
        </div>
        <div className="copper-hairline opacity-80" />
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-7 min-w-0">
        {/* Executive KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ivory-tile rounded-[6px] border border-[#E0D9CC] p-4 sm:p-5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7D766B]">Total Prospects</div>
            <div className="font-display text-[30px] font-medium tabular-nums leading-none mt-2">{metrics.total}</div>
            <div className="text-[12px] text-[#7D766B] mt-1.5">{metrics.karnal} Karnal · {metrics.ncr} Delhi/NCR</div>
          </div>

          <button
            onClick={() => { setTab('leads'); setPriorityFilter(priorityFilter === 'Hot' ? 'all' : 'Hot'); }}
            className="text-left rounded-[6px] bg-gradient-to-br from-[#2B1D1A] to-[#181514] border border-[#C87143]/40 p-4 sm:p-5 text-white hover:border-[#C87143] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#E2A27A]">Hot Clients</span>
              <Flame className="h-4 w-4 text-[#E2A27A]" />
            </div>
            <div className="font-display text-[30px] font-medium tabular-nums leading-none mt-2">{metrics.hot}</div>
            <div className="text-[12px] text-white/60 mt-1.5">Tap to filter Hot leads</div>
          </button>

          <div className="ivory-tile rounded-[6px] border border-[#E0D9CC] p-4 sm:p-5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7D766B]">Est. Pipeline</div>
            <div className="font-display text-[28px] font-medium tabular-nums leading-none mt-2 text-[#141413]">{formatINR(metrics.pipeline)}</div>
            <div className="text-[12px] text-[#7D766B] mt-1.5">Illustrative deal value · {metrics.won} won</div>
          </div>

          <button
            onClick={() => setTab('team')}
            className="text-left ivory-tile rounded-[6px] border border-[#E0D9CC] p-4 sm:p-5 hover:border-[#C87143]/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7D766B]">Team Notifs (CC)</span>
              <Bell className="h-4 w-4 text-[#C87143]" />
            </div>
            <div className="font-display text-[30px] font-medium tabular-nums leading-none mt-2">{store.logs.length}</div>
            <div className="text-[12px] text-[#7D766B] mt-1.5">{activeCcEmails.length} active recipients · {metrics.contacted} contacted</div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <Tabs
          active={tab}
          onChange={(k) => setTab(k as typeof tab)}
          tabs={[
            { key: 'leads', label: 'Hot Radar & Leads', count: filteredLeads.length },
            { key: 'team', label: 'Team CC & Notification Log', count: store.logs.length },
            { key: 'skip', label: 'Skip List & Search SOP' },
          ]}
        />

        {/* ===================== TAB 1: RADAR & LEADS ===================== */}
        {tab === 'leads' && (
          <div className="space-y-6">
            {/* Where Are The Hot Clients? Cluster Heatmap + Analytics */}
            <div className="grid lg:grid-cols-12 gap-5">
              <Card className="lg:col-span-5">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-copper" />
                    <CardTitle>Where Hot Clients Are</CardTitle>
                  </div>
                  {clusterFilter !== 'all' && (
                    <button onClick={() => setClusterFilter('all')} className="text-[11.5px] font-medium text-copper hover:underline">
                      Clear cluster
                    </button>
                  )}
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-2.5">
                  {clusters.map((c) => {
                    const active = clusterFilter === c.cluster;
                    return (
                      <button
                        key={c.cluster}
                        onClick={() => setClusterFilter(active ? 'all' : c.cluster)}
                        className={cn(
                          'p-3 rounded-[4px] border text-left transition-colors min-w-0',
                          active
                            ? 'bg-[#141413] text-white border-[#141413]'
                            : 'bg-surface border-border hover:border-copper/50'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn('text-[11px] font-semibold truncate', active ? 'text-white' : 'text-foreground')}>{c.cluster}</span>
                          {c.hot > 0 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-[2px] bg-[#C87143] text-white shrink-0 tabular-nums">
                              {c.hot} Hot
                            </span>
                          )}
                        </div>
                        <div className={cn('text-[11.5px] mt-1 tabular-nums', active ? 'text-white/65' : 'text-muted-foreground')}>
                          {c.total} leads · {formatINR(c.value)}
                        </div>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>

              <Card className="lg:col-span-4">
                <CardHeader>
                  <CardTitle>Hot vs Warm by Cluster</CardTitle>
                </CardHeader>
                <CardContent className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={clusterChart} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={38} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <Tooltip content={<LedgerTooltip format="count" />} cursor={{ fill: 'rgba(20,20,19,0.04)' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} iconType="square" iconSize={8} />
                      <Bar dataKey="Hot" stackId="a" fill="#C87143" radius={[0, 0, 0, 0]} maxBarSize={26} />
                      <Bar dataKey="Other" stackId="a" fill="#181817" radius={[2, 2, 0, 0]} maxBarSize={26} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Pipeline (₹k) by Niche</CardTitle>
                </CardHeader>
                <CardContent className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={verticalChart} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}k`} />
                      <Tooltip content={<LedgerTooltip format="count" />} cursor={{ fill: 'rgba(20,20,19,0.04)' }} />
                      <Bar dataKey="pipeline" name="₹k Pipeline" fill="#1F6A4A" radius={[2, 2, 0, 0]} maxBarSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Clean Filters */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
                <Input className="pl-9 bg-surface" placeholder="Search business, gap, or pitch..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Select className="sm:w-36 bg-surface" value={cityFilter} onChange={(e) => setCityFilter(e.target.value as typeof cityFilter)}>
                <option value="all">All Cities</option>
                <option value="karnal">Karnal Only</option>
                <option value="ncr">Delhi &amp; NCR</option>
              </Select>
              <Select className="sm:w-44 bg-surface" value={verticalFilter} onChange={(e) => setVerticalFilter(e.target.value as typeof verticalFilter)}>
                <option value="all">All Verticals</option>
                <option value="Clinic">Clinics / Doctors</option>
                <option value="Education / TMS">Education / TMS</option>
                <option value="Gym / Fitness">Gyms / Fitness</option>
              </Select>
              <Select className="sm:w-36 bg-surface" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}>
                <option value="all">All Priority</option>
                <option value="Hot">Hot Only</option>
                <option value="Warm">Warm</option>
                <option value="Normal">Normal</option>
              </Select>
            </div>

            {/* Actionable Lead Cards (showing Kya Kami Hai + Kya Pitch Karna right on each card!) */}
            <div className="grid md:grid-cols-2 gap-4">
              {filteredLeads.map((lead) => (
                <Card
                  key={lead.id}
                  className={cn(
                    'flex flex-col overflow-hidden transition-colors',
                    lead.priority === 'Hot' && 'border-[#C87143]/50'
                  )}
                >
                  <div className="p-4 sm:p-5 space-y-3 flex-1">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground tabular-nums">{lead.id}</span>
                          <Badge tone={lead.priority === 'Hot' ? 'gold' : lead.priority === 'Warm' ? 'warning' : 'neutral'}>
                            {lead.priority === 'Hot' ? 'Hot Lead' : lead.priority}
                          </Badge>
                          <Badge tone="navy">{lead.vertical}</Badge>
                        </div>
                        <h3 className="font-display text-[17px] font-semibold text-foreground mt-1.5 leading-snug">{lead.name}</h3>
                        <div className="text-[12px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          <span>{lead.city} · {lead.address}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-display text-[15px] font-semibold tabular-nums">{formatINR(lead.estDeal)}</div>
                        <div className="text-[10.5px] text-muted-foreground">est. value</div>
                      </div>
                    </div>

                    {/* Exact Gap ("Kya Kami Hai") */}
                    <div className="rounded-[3px] border border-[#E4BFBC] bg-[#FBECEB]/55 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#A8322D] inline-flex items-center gap-1.5">
                        <AlertCircle className="h-3 w-3" /> Kya Kami Hai ({lead.websiteGap})
                      </div>
                      <p className="text-[12.5px] text-[#3F2826] leading-relaxed">{lead.gaps[0]}</p>
                    </div>

                    {/* Exact Tailored Pitch ("Kya Pitch Karna") */}
                    <div className="rounded-[3px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8F4824] inline-flex items-center gap-1.5">
                        <Target className="h-3 w-3" /> Kya Pitch Karna
                      </div>
                      <p className="text-[12.5px] text-[#2B211C] leading-relaxed">{lead.pitchOffer}</p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-border bg-surface-muted/35 flex flex-wrap items-center justify-between gap-2">
                    <Select
                      className="h-8 w-36 text-[12px] bg-surface"
                      value={lead.status}
                      onChange={(e) => updateLeadStatus(lead.id, e.target.value as SellbirdStatus)}
                    >
                      {(['New', 'Contacted', 'Replied', 'Demo Booked', 'Won', 'Lost'] as SellbirdStatus[]).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </Select>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => copyWhatsapp(lead)}>
                        <MessageSquare className="h-3.5 w-3.5" /> WA Copy
                      </Button>
                      <Button size="sm" onClick={() => openLead(lead)}>
                        <Mail className="h-3.5 w-3.5" /> Audit &amp; Mail <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 2: TEAM CC & ALERTS ===================== */}
        {tab === 'team' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-5">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-copper" />
                  <CardTitle>Team CC &amp; Notification Recipients</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <label className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-border bg-surface cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">Suryansh Thakur</div>
                    <div className="text-[12px] text-muted-foreground truncate">suryanshthakurwk@gmail.com</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={store.notifySuryansh}
                    onChange={(e) => setStore((p) => ({ ...p, notifySuryansh: e.target.checked }))}
                    className="h-4 w-4 accent-[#C87143]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-border bg-surface cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">Rudra Mehla</div>
                    <div className="text-[12px] text-muted-foreground truncate">work.rudramehla@gmail.com</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={store.notifyRudra}
                    onChange={(e) => setStore((p) => ({ ...p, notifyRudra: e.target.checked }))}
                    className="h-4 w-4 accent-[#C87143]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-border bg-surface cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">Divesh Kumar (Founder)</div>
                    <div className="text-[12px] text-muted-foreground truncate">itsdivesh221@gmail.com</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={store.ccDivesh}
                    onChange={(e) => setStore((p) => ({ ...p, ccDivesh: e.target.checked }))}
                    className="h-4 w-4 accent-[#C87143]"
                  />
                </label>

                <div className="rounded-[3px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3.5 text-[12px] text-[#5E3219] leading-relaxed">
                  <strong>How email &amp; notifications work:</strong> Clicking <strong>Open in Gmail Web</strong> or <strong>Mail App</strong> on any lead opens a real ready-to-send email with all checked team emails pre-filled in <strong>CC</strong>. For automatic background server alerts (without opening Gmail), connect Resend / Gmail SMTP when deploying the backend.
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Outreach &amp; Team Notification Log ({store.logs.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                {store.logs.map((log) => (
                  <div key={log.id} className="p-4 sm:p-5 space-y-1.5 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{log.leadName}</span>
                        <Badge tone={log.channel === 'Gmail Web' ? 'success' : 'gold'}>{log.channel}</Badge>
                      </div>
                      <span className="text-[11.5px] text-muted-foreground tabular-nums">{log.createdAt}</span>
                    </div>
                    <div className="text-muted-foreground">{log.subject}</div>
                    <div className="text-[11.5px] text-copper-700 break-words">
                      <strong>CC Notified:</strong> {log.ccRecipients.join(', ')}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ===================== TAB 3: SKIP LIST & SOP ===================== */}
        {tab === 'skip' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-6">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-oxide" />
                  <CardTitle>Skip List — Already Have Custom Websites</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="divide-y divide-border p-0">
                {SELLBIRD_SKIP_LIST.map((row) => (
                  <div key={row.group} className="px-5 py-3.5 text-[13px]">
                    <div className="font-semibold text-foreground">{row.group}</div>
                    <div className="text-muted-foreground text-[12px] mt-0.5 break-words">{row.domains}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Repeatable Weekly Sellbird SOP</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-[13px] leading-relaxed text-muted-foreground">
                <p><strong className="text-foreground">1. Free-Subdomain Goldmine (warmest buyers):</strong> Search <code className="text-xs bg-surface-muted px-1.5 py-0.5 rounded">site:grexa.site "Noida"</code>, <code className="text-xs bg-surface-muted px-1.5 py-0.5 rounded">site:grexa.site "Karnal"</code>, or <code className="text-xs bg-surface-muted px-1.5 py-0.5 rounded">site:weebly.com "dental" "Delhi"</code>.</p>
                <p><strong className="text-foreground">2. Directory-Only High-Rated SMBs:</strong> On Google Maps filter 4.5★+, 50+ reviews where the Website field is blank or points to Instagram/Justdial/Practo.</p>
                <p><strong className="text-foreground">3. Team Sync:</strong> Keep Suryansh (<code className="text-xs">suryanshthakurwk@gmail.com</code>) &amp; Rudra (<code className="text-xs">work.rudramehla@gmail.com</code>) in CC on every pitch email so follow-ups never drop.</p>
                <p className="text-[11.5px] border-t border-border pt-3">
                  Verification date: 26 Dec 2026. Always do a 10-second Google Maps + Instagram check before dialing.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* ===================== LEAD AUDIT & GMAIL CC COMPOSER MODAL ===================== */}
      {selectedLead && (
        <Modal
          open
          onClose={() => setSelectedLead(null)}
          title={selectedLead.name}
          subtitle={`${selectedLead.id} · ${selectedLead.city} · ${selectedLead.vertical} · Est. ${formatINR(selectedLead.estDeal)}`}
          maxWidth="max-w-2xl"
          footer={
            <>
              <Button variant="outline" size="sm" onClick={copyFullEmail}>
                <Copy className="h-3.5 w-3.5" /> Copy Email
              </Button>
              <Button variant="outline" size="sm" onClick={() => openMailto(selectedLead)}>
                <ExternalLink className="h-3.5 w-3.5" /> Mail App
              </Button>
              <Button size="sm" onClick={() => openGmailCompose(selectedLead)}>
                <Send className="h-3.5 w-3.5" /> Open in Gmail (with CC)
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            {/* Gaps & Idealized Pitch Summary */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-[4px] border border-[#E4BFBC] bg-[#FBECEB]/55 p-3.5 space-y-1.5">
                <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#A8322D]">Kya Kami Hai</div>
                <ul className="space-y-1 text-[12px] text-[#3F2826] list-disc list-inside">
                  {selectedLead.gaps.map((g, i) => <li key={i}>{g}</li>)}
                </ul>
              </div>
              <div className="rounded-[4px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3.5 space-y-2">
                <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8F4824]">Idealized Pitch</div>
                <p className="text-[12px] text-[#2B211C] font-medium leading-relaxed">{selectedLead.pitchOffer}</p>
                <div className="text-[11.5px] text-[#6E4936] border-t border-[#E8BFA7]/70 pt-1.5">
                  <strong>Why now:</strong> {selectedLead.whyNow}
                </div>
              </div>
            </div>

            {/* Meta / Phone / Footprint */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground border-y border-border py-2.5">
              <span><strong>Phone:</strong> {selectedLead.phone}</span>
              <span><strong>Footprint:</strong> {selectedLead.footprint}</span>
            </div>

            {/* Pre-filled Email Composer with CC Team Checkboxes */}
            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Client Email (To)</Label>
                  <Input value={mailTo} onChange={(e) => setMailTo(e.target.value)} placeholder="clinic@example.com (optional — edit in Gmail)" />
                </div>
                <div>
                  <Label>CC / Notify Team</Label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeCcEmails.map((em) => (
                      <span key={em} className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] rounded-[2px] bg-[#181817] text-white">
                        <Check className="h-3 w-3 text-[#E2A27A]" /> {em.split('@')[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label>Subject</Label>
                <Input value={mailSubject} onChange={(e) => setMailSubject(e.target.value)} />
              </div>

              <div>
                <Label>Personalized Email Body</Label>
                <Textarea className="min-h-[140px] text-[12.5px] leading-relaxed" value={mailBody} onChange={(e) => setMailBody(e.target.value)} />
              </div>

              <div>
                <Label>Internal Team Notes</Label>
                <div className="flex gap-2">
                  <Input value={leadNotes} onChange={(e) => setLeadNotes(e.target.value)} placeholder="e.g. Called receptionist, call doctor at 5 PM..." />
                  <Button variant="outline" size="sm" onClick={() => saveLeadNotes(selectedLead.id, leadNotes)}>Save</Button>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ===================== ADD NEW LEAD MODAL ===================== */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Prospect to Sellbird"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!newName.trim()) return;
                const id = `SHV-${String(store.leads.length + 1).padStart(3, '0')}`;
                const lead: SellbirdLead = {
                  id,
                  name: newName.trim(),
                  contactName: newContact.trim() || 'Owner / Admin',
                  vertical: newVertical,
                  city: newCity.trim() || 'Karnal',
                  cluster: `${newCity.trim() || 'Karnal'} · Custom`,
                  address: newAddress.trim() || newCity,
                  phone: newPhone.trim() || 'Lookup on Maps',
                  emailHint: '',
                  footprint: newFootprint.trim(),
                  websiteGap: 'No Website Found',
                  priority: newPriority,
                  estDeal: Number(newDeal) || 25000,
                  status: 'New',
                  gaps: [newGap.trim()],
                  pitchOffer: newPitch.trim(),
                  whyNow: 'Added manually by Sahavia team.',
                  whatsappDraft: `Namaste, Divesh from Sahavia (${SELLBIRD_TEAM.owner.email}). ${newName} ke liye ${newPitch}`,
                  emailSubject: `Quick idea for ${newName.trim()}`,
                  emailBody: `Namaste ${newContact || 'Team'},\n\nI noticed for ${newName}: ${newGap}\n\nWe can help with: ${newPitch}\n\nWarm regards,\nDivesh Kumar · Sahavia\nitsdivesh221@gmail.com`,
                };
                setStore((p) => ({ ...p, leads: [lead, ...p.leads] }));
                setNewName('');
                setNewContact('');
                setNewAddress('');
                setNewPhone('');
                setAddOpen(false);
                toast.success(`${lead.name} added to Sellbird`);
              }}
            >
              Add Lead
            </Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Label>Business Name *</Label><Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Verma Skin Clinic" /></div>
          <div><Label>Contact / Doctor</Label><Input value={newContact} onChange={(e) => setNewContact(e.target.value)} /></div>
          <div><Label>Phone</Label><Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} /></div>
          <div>
            <Label>Vertical</Label>
            <Select value={newVertical} onChange={(e) => setNewVertical(e.target.value as SellbirdVertical)}>
              <option value="Clinic">Clinic</option>
              <option value="Education / TMS">Education / TMS</option>
              <option value="Gym / Fitness">Gym / Fitness</option>
            </Select>
          </div>
          <div>
            <Label>Priority</Label>
            <Select value={newPriority} onChange={(e) => setNewPriority(e.target.value as SellbirdPriority)}>
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="Normal">Normal</option>
            </Select>
          </div>
          <div><Label>City</Label><Input value={newCity} onChange={(e) => setNewCity(e.target.value)} /></div>
          <div><Label>Est. Deal (INR)</Label><Input type="number" value={newDeal} onChange={(e) => setNewDeal(Number(e.target.value))} /></div>
          <div className="sm:col-span-2"><Label>Area / Address</Label><Input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} /></div>
          <div className="sm:col-span-2"><Label>Current Footprint</Label><Input value={newFootprint} onChange={(e) => setNewFootprint(e.target.value)} /></div>
          <div className="sm:col-span-2"><Label>Kya Kami Hai (Gap)</Label><Input value={newGap} onChange={(e) => setNewGap(e.target.value)} /></div>
          <div className="sm:col-span-2"><Label>Kya Pitch Karna</Label><Input value={newPitch} onChange={(e) => setNewPitch(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
