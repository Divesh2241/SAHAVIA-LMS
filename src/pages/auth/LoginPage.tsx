import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { LiveIstClock, PulseDot, SahaviaMark } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Input, Label, Select, Tabs } from '@/components/ui';
import { DEMO_ACCOUNTS } from '@/data/seed';
import { useApp } from '@/store/AppContext';
import { UserRole } from '@/types/domain';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ROLE_META: Record<
  UserRole,
  { label: string; desc: string; icon: React.FC<{ className?: string }>; highlights: string[] }
> = {
  admin: {
    label: 'Admin / Director',
    desc: 'Operations ledger, fee automation, conflict-free timetable, reports & academic radar.',
    icon: ShieldCheck,
    highlights: ['120 students · 6 batches', 'Biometric & QR rules', 'CSV/PDF exports'],
  },
  teacher: {
    label: 'Teacher',
    desc: 'Keyboard & QR attendance, pending scan verification, homework grading & marks entry.',
    icon: UserCheck,
    highlights: ['P/A/L keyboard flow', 'Live QR token sweep', 'Instant parent alerts'],
  },
  student: {
    label: 'Student',
    desc: 'Timetable, live classrooms, Catch Up Learning videos, assignments & private report cards.',
    icon: GraduationCap,
    highlights: ['Missed-class videos', 'Revision quiz tracker', 'Digital QR ID card'],
  },
  parent: {
    label: 'Parent',
    desc: 'Real-time ward attendance, polite alerts, growth charts, receipts & multi-child view.',
    icon: Users,
    highlights: ['2 linked wards seeded', 'WhatsApp-style previews', 'Leave & receipts'],
  },
};

export const LoginPage: React.FC = () => {
  const { state, loginAsRole, loginByEmail, registerDemoAccount } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState<string>(DEMO_ACCOUNTS.admin.email);
  const [password, setPassword] = useState<string>(DEMO_ACCOUNTS.admin.passwordLabel);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedRole, setCopiedRole] = useState<string | null>(null);

  // Register fields
  const [regRole, setRegRole] = useState<Exclude<UserRole, 'admin'>>('student');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+91 98120 ');
  const [regPassword, setRegPassword] = useState('Demo@123');
  const [regBatchId, setRegBatchId] = useState('batch-12-com');
  const [regLinkEmail, setRegLinkEmail] = useState('aarav.gupta@student.bsacademy.edu.in');

  const [previewTick, setPreviewTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setPreviewTick((t) => (t + 1) % 3), 3600);
    return () => window.clearInterval(id);
  }, []);

  const previewEvents = [
    { label: 'QR Verified', detail: 'Aarav Gupta (Roll #18) · 12-COM · Room 301', tone: 'text-emerald-300' },
    { label: 'Parent Dispatch', detail: 'Gentle fee reminder queued · Invoice BSA-INV-4135', tone: 'text-amber-300' },
    { label: 'Catch-Up Sync', detail: 'Goodwill Valuation quiz completed · 100%', tone: 'text-sky-300' },
  ];
  const liveEvent = previewEvents[previewTick];

  const selectRole = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(DEMO_ACCOUNTS[role].email);
    setPassword(DEMO_ACCOUNTS[role].passwordLabel);
    setErrorMsg(null);
  };

  const handleCopy = (role: UserRole) => {
    const val = DEMO_ACCOUNTS[role].email;
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedRole(role);
    toast.success(`Copied ${role} email: ${val}`);
    window.setTimeout(() => setCopiedRole(null), 1500);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = loginByEmail(email, password);
    if (!res.ok || !res.role) {
      setErrorMsg(res.error || 'Unable to sign in.');
      return;
    }
    navigate(`/${res.role}`);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = registerDemoAccount({
      role: regRole,
      fullName: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      batchId: regBatchId,
      linkStudentEmail: regLinkEmail,
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Registration failed.');
      return;
    }
    navigate(`/${regRole}`);
  };

  const quickEnter = (role: UserRole) => {
    loginAsRole(role);
    navigate(`/${role}`);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* Left Architectural Blueprint Showcase */}
      <div className="lg:col-span-6 sahavia-blueprint text-white relative overflow-hidden flex flex-col justify-between p-8 sm:p-12 border-b-4 lg:border-b-0 lg:border-r-4 border-gold">
        <span className="hidden sm:block absolute top-4 left-4 w-3 h-3 border-t border-l border-white/25" />
        <span className="hidden sm:block absolute top-4 right-4 w-3 h-3 border-t border-r border-white/25" />
        <span className="hidden sm:block absolute bottom-4 left-4 w-3 h-3 border-b border-l border-white/25" />
        <span className="hidden sm:block absolute bottom-4 right-4 w-3 h-3 border-b border-r border-white/25" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <BrandLogo size="lg" inverted subtitle="Sector 7, Karnal · Haryana" />
          <div className="flex items-center gap-2.5">
            <LiveIstClock className="hidden sm:inline text-white/60" />
            <span className="font-mono text-[10px] font-semibold tracking-[0.1em] uppercase px-2 py-1 rounded border border-red-400/50 bg-red-900/40 text-red-100">
              DEMO
            </span>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-6 max-w-xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold">
            CAMPUS OS · CLASSES 09 – 12
          </div>
          <h1 className="font-display text-4xl sm:text-[46px] font-medium leading-[1.08] tracking-tight">
            Registers replaced by a single live ledger.
          </h1>
          <div className="gold-rule" />
          <p className="text-sm text-white/75 leading-relaxed max-w-lg">
            Purpose-built for B.S. Academy, Karnal. Teacher QR & keyboard attendance, instant parent alerts, fee receipts, assessment analytics, and missed-class lecture recovery — synced across four isolated role portals.
          </p>

          {/* Live Preview Feed */}
          <div className="rounded-md border border-white/15 bg-white/[0.045] backdrop-blur-sm p-4 flex items-center gap-4">
            <div className="relative bg-white p-1.5 rounded shrink-0 overflow-hidden">
              <QRCodeSVG value={`BSA-PREVIEW-12COM-K9X${previewTick}`} size={68} fgColor="#0E1A3F" />
              <div className="qr-laser absolute left-1 right-1 top-1 h-[1.5px] bg-gold" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <PulseDot colorClass="bg-emerald-400 text-emerald-400 h-1.5 w-1.5" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">Live Campus Feed · Room 301</span>
              </div>
              <div key={previewTick} className="reveal-up">
                <div className={cn('text-xs font-semibold', liveEvent.tone)}>{liveEvent.label}</div>
                <div className="text-[11px] text-white/80 truncate">{liveEvent.detail}</div>
              </div>
              <div className="flex gap-4 font-mono text-[10px] text-white/55 pt-1 border-t border-white/10 tabular-nums">
                <span><strong className="text-gold">{state.students.length}</strong> students</span>
                <span><strong className="text-gold">{state.teachers.length}</strong> faculty</span>
                <span><strong className="text-gold">{state.batches.length}</strong> batches</span>
              </div>
            </div>
          </div>

          {/* Seeded Accounts Cheatsheet on Left Hero (easy for team demos!) */}
          <div className="rounded-md border border-white/15 bg-black/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-mono uppercase tracking-wider text-gold font-semibold">Demo Credentials Sheet</span>
              <span className="font-mono text-white/65">Password: <strong className="text-white">Demo@123</strong></span>
            </div>
            <div className="divide-y divide-white/10 text-[11px]">
              {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                <div key={r} className="py-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="font-mono uppercase text-[9px] w-14 text-gold/90 shrink-0">{r}</span>
                    <span className="font-mono text-white/85 truncate">{DEMO_ACCOUNTS[r].email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(r)}
                    className="p-1 rounded hover:bg-white/10 text-white/70 hover:text-white shrink-0"
                    title={`Copy ${r} email`}
                  >
                    {copiedRole === r ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/60 border-t border-white/15 pt-4">
          <span className="font-mono">BSA-OS · 2026–27 EDITION</span>
          <span className="inline-flex items-center gap-1.5">
            <SahaviaMark className="text-white/80" />
            <span>Engineered by <strong className="text-white">Sahavia</strong></span>
          </span>
        </div>
      </div>

      {/* Right Sign-In & Register Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-lg space-y-5 reveal-up">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-burgundy uppercase tracking-[0.12em] mb-1">
                {mode === 'signin' ? <KeyRound className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                Role-Scoped Access
              </div>
              <h2 className="font-display text-3xl font-semibold text-navy dark:text-foreground">
                {mode === 'signin' ? 'Open Campus Console' : 'Register Demo Account'}
              </h2>
            </div>

            <Tabs
              active={mode}
              onChange={(k) => { setMode(k as 'signin' | 'register'); setErrorMsg(null); }}
              tabs={[
                { key: 'signin', label: 'Sign In' },
                { key: 'register', label: 'Register' },
              ]}
            />
          </div>

          {errorMsg && (
            <div className="rounded-md border border-oxide/40 bg-oxide-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-oxide dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'signin' ? (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((role) => {
                  const meta = ROLE_META[role];
                  const Icon = meta.icon;
                  const isActive = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => selectRole(role)}
                      className={cn(
                        'p-3 rounded-md border text-left card-tactile',
                        isActive
                          ? 'border-navy bg-navy-50/75 dark:bg-gold/10 dark:border-gold shadow-subtle'
                          : 'border-border bg-surface hover:bg-surface-muted/70'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={cn('h-4 w-4', isActive ? 'text-navy dark:text-gold' : 'text-muted-foreground')} />
                        {isActive && <CheckCircle2 className="h-3.5 w-3.5 text-navy dark:text-gold" />}
                      </div>
                      <div className="text-xs font-semibold text-foreground mt-2">{meta.label}</div>
                      <div className="text-[11px] text-muted-foreground truncate mt-0.5">{DEMO_ACCOUNTS[role].name}</div>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="login-email">Registered Email (resolves role automatically)</Label>
                    <Input
                      id="login-email"
                      type="email"
                      className="font-mono text-xs"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="login-pass">Password (seeded default: Demo@123)</Label>
                    <Input
                      id="login-pass"
                      type="password"
                      className="font-mono text-xs"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" size="lg" className="w-full">
                  Sign In to Portal
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <div className="pt-2 border-t border-border">
                <div className="text-[11px] text-muted-foreground mb-2">Or one-click jump (no password typing during live pitch):</div>
                <div className="flex flex-wrap gap-1.5">
                  {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((role) => (
                    <Button key={role} variant="outline" size="sm" onClick={() => quickEnter(role)}>
                      Launch {role}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5 rounded-md border border-border bg-surface p-5 shadow-subtle">
              <div className="text-xs text-muted-foreground leading-relaxed">
                Creates a live sandbox account persisted in this browser — visible immediately in Admin directory & role portals.{' '}
                <strong className="text-foreground">Admin accounts cannot self-register</strong> (provisioned by Director only).
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['student', 'parent', 'teacher'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegRole(r)}
                    className={cn(
                      'py-2 rounded-md border text-xs font-semibold capitalize transition-colors',
                      regRole === r
                        ? 'bg-navy text-white border-navy dark:bg-gold dark:text-navy-950'
                        : 'border-border bg-surface-muted/40 text-foreground hover:bg-surface-muted'
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Full Name *</Label>
                  <Input required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="e.g. Rohan Verma" />
                </div>
                <div>
                  <Label>Phone *</Label>
                  <Input required value={regPhone} onChange={(e) => setRegPhone(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <Label>Email Address *</Label>
                  <Input required type="email" className="font-mono text-xs" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="rohan@example.com" />
                </div>
                <div>
                  <Label>Create Password *</Label>
                  <Input required type="password" className="font-mono text-xs" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                </div>
                {regRole === 'student' && (
                  <div>
                    <Label>Select Batch</Label>
                    <Select value={regBatchId} onChange={(e) => setRegBatchId(e.target.value)}>
                      {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
                    </Select>
                  </div>
                )}
                {regRole === 'parent' && (
                  <div>
                    <Label>Link Child Email</Label>
                    <Input className="font-mono text-xs" value={regLinkEmail} onChange={(e) => setRegLinkEmail(e.target.value)} />
                  </div>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full">
                Create {regRole.charAt(0).toUpperCase() + regRole.slice(1)} Account & Enter
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          )}

          <p className="text-[11px] text-muted-foreground text-center">
            Sandbox environment with synthetic Karnal academy records. No external messages or real payments occur.
          </p>
        </div>
      </div>
    </div>
  );
};
