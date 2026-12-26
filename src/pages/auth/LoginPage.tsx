import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { InstallAppModal } from '@/components/shared/InstallAppModal';
import { SahaviaMark } from '@/components/shared/StudioPrimitives';
import { Button, Input, Label, Select } from '@/components/ui';
import { DEMO_ACCOUNTS } from '@/data/seed';
import { useApp } from '@/store/AppContext';
import { useTms } from '@/store/TmsContext';
import { UserRole } from '@/types/domain';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  shortDesc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { role: 'admin', label: 'Admin', shortDesc: 'Full campus control', icon: ShieldCheck },
  { role: 'teacher', label: 'Teacher', shortDesc: 'Attendance & grading', icon: UserCheck },
  { role: 'student', label: 'Student', shortDesc: 'Classes & homework', icon: GraduationCap },
  { role: 'parent', label: 'Parent', shortDesc: 'Alerts, fees & leave', icon: Users },
];

const EDITIONS: {
  key: 'tms' | 'ums' | 'sms' | 'cms';
  code: string;
  title: string;
  desc: string;
  status: string;
}[] = [
  { key: 'tms', code: 'TMS', title: 'Tuition Mode', desc: '100 students · Classes 11–12', status: 'Recommended' },
  { key: 'ums', code: 'UMS', title: 'University OS', desc: 'Full 16-module campus ERP', status: 'Live' },
  { key: 'sms', code: 'SMS', title: 'School ERP', desc: 'K–12 classes & parent app', status: 'Live' },
  { key: 'cms', code: 'CMS', title: 'Multi-Branch', desc: 'Franchise & HQ chains', status: 'Roadmap' },
];

export const LoginPage: React.FC = () => {
  const { state, loginByEmail, registerDemoAccount } = useApp();
  const { setRole: setTmsRole } = useTms();
  const navigate = useNavigate();

  const [edition, setEdition] = useState<'tms' | 'ums' | 'sms' | 'cms'>('tms');
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState<string>(DEMO_ACCOUNTS.admin.email);
  const [password, setPassword] = useState<string>(DEMO_ACCOUNTS.admin.passwordLabel);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showCreds, setShowCreds] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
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
    toast.success(`Copied ${role} email`);
    window.setTimeout(() => setCopiedRole(null), 1500);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (edition === 'cms') {
      toast.info('CMS (Multi-Branch) is on the Sahavia roadmap. Select TMS, UMS, or SMS.');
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F3EFE8] text-[#181817] w-full max-w-full overflow-x-clip">
      {/* Architectural Top Bar */}
      <header className="h-14 sm:h-16 px-3.5 sm:px-6 lg:px-10 bg-[#F3EFE8] border-b border-[#DFDAD0] flex items-center justify-between gap-2 sm:gap-4 shrink-0 min-w-0">
        <BrandLogo size="sm" subtitle="Sector 7, Karnal" />
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="stamp-demo hidden md:inline-flex">Sandbox Demo</span>
          <div className="inline-flex border border-[#CFC8BC] rounded-[3px] p-0.5 bg-white">
            <button
              type="button"
              onClick={() => { setMode('signin'); setErrorMsg(null); }}
              className={cn(
                'px-2.5 sm:px-3.5 py-1 text-[11.5px] sm:text-[12px] font-medium rounded-[2px] transition-colors',
                mode === 'signin' ? 'bg-[#181817] text-white' : 'text-[#5C5852] hover:text-[#181817]'
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMsg(null); }}
              className={cn(
                'px-2.5 sm:px-3.5 py-1 text-[11.5px] sm:text-[12px] font-medium rounded-[2px] transition-colors',
                mode === 'register' ? 'bg-[#181817] text-white' : 'text-[#5C5852] hover:text-[#181817]'
              )}
            >
              Register
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 grid lg:grid-cols-12 min-w-0">
        {/* Left: Matte Obsidian Editorial Hero */}
        <section className="lg:col-span-6 min-w-0 sahavia-obsidian text-white px-5 py-8 sm:p-10 lg:p-14 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[#2B2A27]">
          <div className="space-y-5 sm:space-y-6 max-w-lg my-auto min-w-0">
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
              <span className="eyebrow-dot" />
              <span>Campus Operating System · Karnal</span>
            </div>

            <h1 className="font-display text-[34px] sm:text-[46px] lg:text-[54px] font-medium leading-[1.04] tracking-[-0.036em] text-white break-words">
              The system
              <br />
              behind calmer
              <br />
              <span className="text-[#D98C60]">academics.</span>
            </h1>

            <p className="text-[15px] text-white/70 leading-relaxed max-w-md pt-2">
              One quiet, purposeful workspace for attendance, fee tracking, parent alerts, homework, examinations, and missed-class recovery.
            </p>

            {/* Minimal Architectural Stat Strip */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-md">
              <div>
                <div className="font-display text-[26px] font-medium text-white tabular-nums leading-none">
                  {state.students.length}
                </div>
                <div className="text-[11px] uppercase tracking-[0.1em] text-white/50 mt-2">Students</div>
              </div>
              <div>
                <div className="font-display text-[26px] font-medium text-white tabular-nums leading-none">
                  {state.teachers.length}
                </div>
                <div className="text-[11px] uppercase tracking-[0.1em] text-white/50 mt-2">Faculty</div>
              </div>
              <div>
                <div className="font-display text-[26px] font-medium text-white tabular-nums leading-none">
                  {state.batches.length}
                </div>
                <div className="text-[11px] uppercase tracking-[0.1em] text-white/50 mt-2">Batches</div>
              </div>
            </div>

            {/* Quiet collapsible credentials drawer & Android Demo App link */}
            <div className="pt-2 max-w-md flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => setShowCreds((v) => !v)}
                className="text-[12px] font-medium text-[#D98C60] hover:text-[#E8A985] inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{showCreds ? 'Hide demo credentials' : 'View demo emails & password'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="text-[12px] font-medium text-white/80 hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-[#D98C60]" />
                <span>Download Android Demo App</span>
              </button>
            </div>
            <div className="max-w-md">

              {showCreds && (
                <div className="mt-3 border border-white/15 bg-black/30 rounded-[3px] divide-y divide-white/10 text-[12px]">
                  <div className="px-3.5 py-2 flex items-center justify-between text-white/60">
                    <span>Shared demo password</span>
                    <span className="font-medium text-white">Demo@123</span>
                  </div>
                  {(['admin', 'teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                    <div key={r} className="px-3.5 py-2 flex items-center justify-between gap-2">
                      <span className="capitalize text-white/75 w-16 shrink-0">{r}</span>
                      <span className="text-white/90 truncate flex-1">{DEMO_ACCOUNTS[r].email}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(r)}
                        className="p-1 text-white/60 hover:text-white shrink-0"
                        title={`Copy ${r} email`}
                      >
                        {copiedRole === r ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-white/50 border-t border-white/10 pt-5">
            <span>B.S. Academy · Sector 7, Karnal · AY 2026–27</span>
            <span className="inline-flex items-center gap-2 text-white/70">
              <SahaviaMark />
              <span>Engineered by Sahavia</span>
            </span>
          </div>
        </section>

        {/* Right: Clean, Uncluttered Portal Entry */}
        <section className="lg:col-span-6 min-w-0 px-4 py-8 sm:p-10 lg:p-12 flex items-center justify-center bg-[#F3EFE8]">
          <div className="w-full max-w-[460px] min-w-0 space-y-6 sm:space-y-7 reveal-up">
            {/* Step 1: Select Suite Mode */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-[#716D66]">
                <span className="eyebrow-dot" />
                <span>1 · Select Edition</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {EDITIONS.map((ed) => {
                  const active = edition === ed.key;
                  return (
                    <button
                      key={ed.key}
                      type="button"
                      onClick={() => setEdition(ed.key)}
                      className={cn(
                        'p-2.5 sm:p-3.5 rounded-[3px] border text-left transition-colors group min-w-0',
                        active
                          ? 'bg-[#181817] text-white border-[#181817]'
                          : 'bg-white text-[#181817] border-[#DFDAD0] hover:border-[#181817]/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-semibold text-[15px] tracking-[-0.02em]">{ed.code}</span>
                        <ArrowUpRight
                          className={cn(
                            'h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                            active ? 'text-[#D98C60]' : 'text-[#8C877E]'
                          )}
                        />
                      </div>
                      <div className={cn('text-[12.5px] font-medium mt-1', active ? 'text-white' : 'text-[#181817]')}>
                        {ed.title}
                      </div>
                      <div className={cn('text-[11px] mt-0.5', active ? 'text-white/60' : 'text-[#716D66]')}>
                        {ed.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-[3px] border border-[#E4BFBC] bg-[#FBECEB] px-3.5 py-2.5 text-[12.5px] text-[#A8322D] flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {mode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-6">
                {/* Step 2: Select Role */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-[#716D66]">
                    <span className="eyebrow-dot" />
                    <span>2 · Choose Role</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ROLE_OPTIONS.map((item) => {
                      const Icon = item.icon;
                      const active = selectedRole === item.role;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => selectRole(item.role)}
                          className={cn(
                            'px-3.5 py-3 rounded-[3px] border text-left transition-colors flex items-center gap-3',
                            active
                              ? 'border-[#C87143] bg-[#FBF1EB] text-[#181817]'
                              : 'border-[#DFDAD0] bg-white text-[#181817] hover:border-[#BDB6AA]'
                          )}
                        >
                          <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-[#C87143]' : 'text-[#716D66]')} />
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold leading-tight">{item.label}</div>
                            <div className="text-[11px] text-[#716D66] truncate mt-0.5">{item.shortDesc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Auto-filled Credentials + Single Primary Button */}
                <div className="space-y-3.5 bg-white border border-[#DFDAD0] rounded-[3px] p-5">
                  <div>
                    <Label htmlFor="login-email">Email Address</Label>
                    <Input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="login-pass">Password</Label>
                    <Input
                      id="login-pass"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" size="lg" className="w-full justify-between mt-1 px-4 sm:px-6 text-[12.5px] sm:text-[13.5px]">
                    <span className="truncate">Open {edition.toUpperCase()} as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4 bg-white border border-[#DFDAD0] rounded-[3px] p-6">
                <div>
                  <h2 className="font-display text-[20px] font-medium text-[#181817]">Create Demo Account</h2>
                  <p className="text-[12px] text-[#716D66] mt-1">
                    Stored in this browser session. Admin accounts cannot self-register.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['student', 'parent', 'teacher'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRegRole(r)}
                      className={cn(
                        'py-2 rounded-[3px] border text-[12.5px] font-medium capitalize transition-colors',
                        regRole === r
                          ? 'bg-[#181817] text-white border-[#181817]'
                          : 'border-[#DFDAD0] bg-[#F9F7F3] text-[#181817] hover:border-[#BDB6AA]'
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Full Name</Label>
                    <Input required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Rohan Verma" />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input required value={regPhone} onChange={(e) => setRegPhone(e.target.value)} />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Email</Label>
                    <Input required type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="rohan@example.com" />
                  </div>
                  <div>
                    <Label>Password</Label>
                    <Input required type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                  </div>
                  {regRole === 'student' && (
                    <div>
                      <Label>Batch</Label>
                      <Select value={regBatchId} onChange={(e) => setRegBatchId(e.target.value)}>
                        {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </Select>
                    </div>
                  )}
                  {regRole === 'parent' && (
                    <div>
                      <Label>Link Child Email</Label>
                      <Input value={regLinkEmail} onChange={(e) => setRegLinkEmail(e.target.value)} />
                    </div>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full justify-between">
                  <span>Create {regRole.charAt(0).toUpperCase() + regRole.slice(1)} Account</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </form>
            )}

            <p className="text-[11.5px] text-[#716D66] text-center">
              All records are synthetic demo data. No real messages or payments are sent.
            </p>
          </div>
        </section>
      </div>
      <InstallAppModal open={installOpen} onClose={() => setInstallOpen(false)} />
    </div>
  );
};
