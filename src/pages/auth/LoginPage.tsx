import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { LiveIstClock, SahaviaMark } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Input, Label, Select, Tabs } from '@/components/ui';
import { DEMO_ACCOUNTS } from '@/data/seed';
import { useApp } from '@/store/AppContext';
import { useTms } from '@/store/TmsContext';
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
  const { setRole: setTmsRole } = useTms();
  const navigate = useNavigate();

  const [edition, setEdition] = useState<'tms' | 'ums' | 'sms' | 'cms'>('tms');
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
    if (edition === 'cms') {
      toast.info('CMS (Multi-Branch Coaching Chain) is on the Sahavia roadmap.');
      return;
    }
    const res = loginByEmail(email, password);
    if (!res.ok || !res.role) {
      setErrorMsg(res.error || 'Unable to sign in.');
      return;
    }
    if (edition === 'tms') {
      setTmsRole(res.role);
      navigate('/tms');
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
    if (edition === 'tms') {
      setTmsRole(regRole);
      navigate('/tms');
      return;
    }
    navigate(`/${regRole}`);
  };

  const quickEnter = (role: UserRole) => {
    if (edition === 'cms') {
      toast.info('CMS is planned — launch TMS, UMS, or SMS to explore live.');
      return;
    }
    loginAsRole(role);
    if (edition === 'tms') {
      setTmsRole(role);
      navigate('/tms');
      return;
    }
    navigate(`/${role}`);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* Left Institutional Panel */}
      <div className="lg:col-span-6 sahavia-blueprint text-white relative overflow-hidden flex flex-col justify-between p-8 sm:p-12 border-b-4 lg:border-b-0 lg:border-r-4 border-gold">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <BrandLogo size="lg" inverted subtitle="Sector 7, Karnal · Haryana" />
          <div className="flex items-center gap-2.5">
            <LiveIstClock className="hidden sm:inline text-slate-300" />
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded border border-red-400/40 bg-red-900/40 text-red-100">
              Demo
            </span>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-5 max-w-xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-gold">
            Campus Management Portal · Classes 9–12
          </div>
          <h1 className="font-display text-4xl sm:text-[42px] font-bold leading-[1.12] tracking-tight">
            One portal for admin, faculty, students &amp; parents.
          </h1>
          <div className="gold-rule" />
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-lg">
            Manage daily attendance, QR verification, timetables, fee receipts, examinations, homework, and missed-class recordings across all batches in one unified workspace.
          </p>

          {/* Compact Campus Stats */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="rounded-md border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
              <div className="font-display text-xl font-bold text-white tabular-nums">{state.students.length}</div>
              <div className="text-xs text-slate-400">Students</div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
              <div className="font-display text-xl font-bold text-white tabular-nums">{state.teachers.length}</div>
              <div className="text-xs text-slate-400">Faculty</div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
              <div className="font-display text-xl font-bold text-white tabular-nums">{state.batches.length}</div>
              <div className="text-xs text-slate-400">Active Batches</div>
            </div>
          </div>

          {/* Seeded Accounts Cheatsheet */}
          <div className="rounded-md border border-white/15 bg-black/25 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gold">Demo Login Credentials</span>
              <span className="text-slate-300">Password: <strong className="text-white font-mono">Demo@123</strong></span>
            </div>
            <div className="divide-y divide-white/10 text-xs">
              {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                <div key={r} className="py-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span className="capitalize font-semibold w-14 text-slate-300 shrink-0">{r}</span>
                    <span className="font-mono text-[11px] text-white/90 truncate">{DEMO_ACCOUNTS[r].email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(r)}
                    className="p-1 rounded hover:bg-white/10 text-slate-300 hover:text-white shrink-0"
                    title={`Copy ${r} email`}
                  >
                    {copiedRole === r ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 border-t border-white/10 pt-4">
          <span>B.S. Academy · Sector 7, Karnal · AY 2026–27</span>
          <span className="inline-flex items-center gap-1.5">
            <SahaviaMark className="text-slate-300" />
            <span>Built by <strong className="text-white">Sahavia</strong></span>
          </span>
        </div>
      </div>

      {/* Right Sign-In & Register Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-lg space-y-5 reveal-up">
          {/* 4-Option Sahavia Suite Picker */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-muted-foreground">Choose Sahavia Product Edition</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: 'tms' as const, code: 'TMS', label: 'Tuition Mode', sub: '100 stu · 11–12', tag: 'B.S. Academy' },
                { key: 'ums' as const, code: 'UMS', label: 'University', sub: 'Full 16 modules', tag: 'Live' },
                { key: 'sms' as const, code: 'SMS', label: 'School ERP', sub: 'K–12 campus', tag: 'Live' },
                { key: 'cms' as const, code: 'CMS', label: 'Multi-Branch', sub: 'Chains & HQ', tag: 'Planned' },
              ].map((ed) => {
                const active = edition === ed.key;
                return (
                  <button
                    key={ed.key}
                    type="button"
                    onClick={() => setEdition(ed.key)}
                    className={cn(
                      'p-2.5 rounded-md border text-left transition-colors',
                      active
                        ? 'border-navy bg-navy text-white dark:border-gold dark:bg-gold dark:text-navy-950'
                        : 'border-border bg-surface hover:bg-surface-muted text-foreground'
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display font-bold text-sm">{ed.code}</span>
                      <span className={cn(
                        'text-[9px] font-semibold px-1.5 py-0.5 rounded',
                        active ? 'bg-gold text-navy-950 dark:bg-navy dark:text-white' : ed.key === 'cms' ? 'bg-surface-muted text-muted-foreground' : 'bg-verdigris-50 text-verdigris'
                      )}>
                        {ed.tag}
                      </span>
                    </div>
                    <div className="text-[11px] font-medium mt-1 leading-tight">{ed.label}</div>
                    <div className={cn('text-[10px]', active ? 'text-white/75 dark:text-navy-950/75' : 'text-muted-foreground')}>{ed.sub}</div>
                  </button>
                );
              })}
            </div>
            {edition === 'cms' && (
              <div className="rounded-md border border-border bg-surface-muted/70 px-3 py-2 text-xs text-muted-foreground">
                <strong>CMS (Coaching Chain Multi-Branch)</strong> is on the Sahavia roadmap for multi-centre franchises. Select <strong>TMS</strong>, <strong>UMS</strong>, or <strong>SMS</strong> to enter a live working portal.
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy uppercase tracking-wide mb-1">
                {mode === 'signin' ? <KeyRound className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                Role-Based Access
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
                      className="text-sm"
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
                      className="text-sm"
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
