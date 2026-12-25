import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  BellRing,
  Check,
  CheckCircle2,
  Cpu,
  Edit3,
  Keyboard,
  Lock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { PulseDot, QrScannerFrame } from '@/components/shared/StudioPrimitives';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, ProgressBar, Select, Tabs } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { AttendanceStatus } from '@/types/domain';
import { POLITE_TEMPLATES } from '@/lib/notifications';
import { cn, formatDateShort, formatRelativeTime, TODAY_ISO } from '@/lib/utils';

export const TeacherAttendancePage: React.FC = () => {
  const {
    state,
    markSessionAttendance,
    rotateSessionQr,
    submitStudentQrScan,
    reviewPendingQrScan,
    submitCorrectionRequest,
  } = useApp();

  const [tab, setTab] = useState('roster');
  const [batchId, setBatchId] = useState('batch-12-com');
  const [subjectId, setSubjectId] = useState('sub-12-acc');
  const [date, setDate] = useState(TODAY_ISO);
  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});
  const [activeRowIdx, setActiveRowIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [corrTarget, setCorrTarget] = useState<{ studentId: string; prev: AttendanceStatus; recordId: string } | null>(null);
  const [corrStatus, setCorrStatus] = useState<AttendanceStatus>('present');
  const [corrReason, setCorrReason] = useState('');

  const batch = state.batches.find((b) => b.id === batchId) || state.batches[0];
  const subject = state.subjects.find((s) => s.id === subjectId) || state.subjects[0];
  const students = useMemo(
    () => state.students.filter((s) => s.batchId === batchId && s.isActive).sort((a, b) => a.rollNo - b.rollNo),
    [state.students, batchId]
  );

  const sessionMeta = useMemo(
    () =>
      state.attendanceSessions.find((s) => s.batchId === batchId && s.date === date) || {
        id: `sess-${batch.code.toLowerCase()}-${date}`,
        batchId,
        subjectId,
        teacherId: state.session?.userId || 't-1',
        date,
        startTime: '08:30',
        endTime: '09:45',
        room: batch.room,
        isLocked: false,
        qrToken: `BSA-${batch.code}-LIVE-${date.replace(/-/g, '')}`,
      },
    [state.attendanceSessions, batchId, subjectId, date, batch.code, batch.room, state.session?.userId]
  );

  useEffect(() => {
    const map: Record<string, AttendanceStatus> = {};
    students.forEach((stu) => {
      const existing = state.attendanceRecords.find(
        (r) => r.batchId === batchId && r.date === date && r.studentId === stu.id
      );
      map[stu.id] = existing?.status || 'present';
    });
    setDraft(map);
    setActiveRowIdx(0);
  }, [batchId, date, students, state.attendanceRecords]);

  // Real 1-second countdown for rotating QR session token
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Keyboard-driven rapid roster marking (P / A / L / V / Up / Down)
  useEffect(() => {
    if (tab !== 'roster' || sessionMeta.isLocked || previewOpen || corrTarget) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const key = e.key.toLowerCase();
      if (e.key === 'ArrowDown' || key === 'j') {
        e.preventDefault();
        setActiveRowIdx((i) => Math.min(students.length - 1, i + 1));
      } else if (e.key === 'ArrowUp' || key === 'k') {
        e.preventDefault();
        setActiveRowIdx((i) => Math.max(0, i - 1));
      } else if (['p', 'a', 'l', 'v'].includes(key)) {
        const stu = students[activeRowIdx];
        if (!stu) return;
        e.preventDefault();
        const st: AttendanceStatus =
          key === 'p' ? 'present' : key === 'a' ? 'absent' : key === 'l' ? 'late' : 'leave';
        setDraft((prev) => ({ ...prev, [stu.id]: st }));
        setActiveRowIdx((i) => Math.min(students.length - 1, i + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, sessionMeta.isLocked, previewOpen, corrTarget, students, activeRowIdx]);

  const counts = useMemo(() => {
    const vals = Object.values(draft);
    return {
      present: vals.filter((v) => v === 'present').length,
      absent: vals.filter((v) => v === 'absent').length,
      late: vals.filter((v) => v === 'late').length,
      leave: vals.filter((v) => v === 'leave').length,
      total: students.length,
    };
  }, [draft, students.length]);

  const markAllPresent = () => {
    const map: Record<string, AttendanceStatus> = {};
    students.forEach((s) => { map[s.id] = 'present'; });
    setDraft(map);
  };

  const handleSave = (lockAfter: boolean) => {
    const payload: Record<string, { status: AttendanceStatus }> = {};
    Object.entries(draft).forEach(([id, st]) => { payload[id] = { status: st }; });
    markSessionAttendance({
      sessionId: sessionMeta.id,
      batchId,
      subjectId,
      teacherId: state.session?.userId || 't-1',
      date,
      statuses: payload,
      lockAfter,
    });
  };

  const pendingForSession = state.pendingQrScans.filter((p) => p.sessionId === sessionMeta.id || batchId === 'batch-12-com');
  const activeQrToken = sessionMeta.qrToken || `BSA-${batch.code}-${date}`;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleRotate = () => {
    rotateSessionQr(sessionMeta.id);
    setSecondsLeft(600);
  };

  const simulateLiveScan = () => {
    const alreadyIds = new Set(state.pendingQrScans.map((p) => p.studentId));
    const candidate = students.find((s) => !alreadyIds.has(s.id)) || students[0];
    if (!candidate) return;
    submitStudentQrScan(sessionMeta.id, candidate.id, activeQrToken);
  };

  const statusButtons: { key: AttendanceStatus; shortcut: string; label: string; activeCls: string }[] = [
    { key: 'present', shortcut: 'P', label: 'Present', activeCls: 'bg-verdigris text-white border-verdigris' },
    { key: 'absent', shortcut: 'A', label: 'Absent', activeCls: 'bg-oxide text-white border-oxide' },
    { key: 'late', shortcut: 'L', label: 'Late', activeCls: 'bg-gold-600 text-white border-gold-600' },
    { key: 'leave', shortcut: 'V', label: 'Leave', activeCls: 'bg-navy-600 text-white border-navy-600' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Attendance Engine · Scenario 01"
        title="Roster, Rotating QR & Verification"
        description="Rapid keyboard-driven roll call, dynamic laser-framed QR check-in with live expiry, lock protection, and polite parent alerts."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
              <BellRing className="h-3.5 w-3.5 text-gold-600" /> Alert Preview
            </Button>
            {sessionMeta.isLocked && (
              <Badge tone="success" className="h-8 px-3 font-mono"><Lock className="h-3 w-3" /> LOCKED</Badge>
            )}
          </div>
        }
      />

      {/* Session Picker */}
      <Card className="p-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <Label>Batch</Label>
            <Select value={batchId} onChange={(e) => {
              const nb = state.batches.find((b) => b.id === e.target.value);
              setBatchId(e.target.value);
              if (nb?.subjectIds[0]) setSubjectId(nb.subjectIds[0]);
            }}>
              {state.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.room})</option>)}
            </Select>
          </div>
          <div>
            <Label>Subject</Label>
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {batch.subjectIds.map((id) => {
                const s = state.subjects.find((x) => x.id === id);
                return s ? <option key={s.id} value={s.id}>{s.name} ({s.code})</option> : null;
              })}
            </Select>
          </div>
          <div>
            <Label>Session Date</Label>
            <Input type="date" className="font-mono text-xs" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Instant Ledger Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
        <div className="rounded-md border border-border bg-surface p-3 shadow-subtle"><div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Roster</div><div className="font-display text-2xl font-semibold tabular-nums mt-0.5">{counts.total}</div></div>
        <div className="rounded-md border border-verdigris/30 bg-verdigris-50/70 dark:bg-emerald-950/30 p-3"><div className="font-mono text-[10px] uppercase tracking-wider text-verdigris dark:text-emerald-300">Present</div><div className="font-display text-2xl font-semibold text-verdigris dark:text-emerald-300 tabular-nums mt-0.5">{counts.present}</div></div>
        <div className="rounded-md border border-oxide/30 bg-oxide-50/70 dark:bg-red-950/30 p-3"><div className="font-mono text-[10px] uppercase tracking-wider text-oxide dark:text-red-300">Absent</div><div className="font-display text-2xl font-semibold text-oxide dark:text-red-300 tabular-nums mt-0.5">{counts.absent}</div></div>
        <div className="rounded-md border border-gold-200 bg-gold-50/70 dark:bg-amber-950/30 p-3"><div className="font-mono text-[10px] uppercase tracking-wider text-gold-700 dark:text-amber-300">Late</div><div className="font-display text-2xl font-semibold text-gold-700 dark:text-amber-300 tabular-nums mt-0.5">{counts.late}</div></div>
        <div className="rounded-md border border-navy-100 bg-navy-50/70 dark:bg-navy-800/40 p-3 col-span-2 sm:col-span-1"><div className="font-mono text-[10px] uppercase tracking-wider text-navy dark:text-navy-200">On Leave</div><div className="font-display text-2xl font-semibold text-navy dark:text-navy-100 tabular-nums mt-0.5">{counts.leave}</div></div>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'roster', label: 'A. Teacher-Led Roster', count: students.length },
          { key: 'qr', label: 'B. Dynamic QR Attendance', count: pendingForSession.length },
          { key: 'biometric', label: 'C. Biometric / RFID Ready', count: state.biometricDevices.length },
        ]}
      />

      {tab === 'roster' && (
        <Card className="overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-surface-muted/40 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {sessionMeta.isLocked ? (
                <span>Roster locked. Submit a Correction Request for Admin approval.</span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Keyboard className="h-3.5 w-3.5 text-navy dark:text-gold" /> Rapid Keys:
                  </span>
                  <span className="font-mono text-[10px]">
                    <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">P</kbd> Present ·{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">A</kbd> Absent ·{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">L</kbd> Late ·{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">V</kbd> Leave ·{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">↑↓</kbd> Row
                  </span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!sessionMeta.isLocked && (
                <>
                  <Button variant="outline" size="sm" onClick={markAllPresent}>
                    <CheckCircle2 className="h-3.5 w-3.5 text-verdigris" /> Mark All Present
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleSave(false)}>
                    Save Draft
                  </Button>
                  <Button size="sm" onClick={() => handleSave(true)}>
                    <Lock className="h-3.5 w-3.5" /> Submit & Lock
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="divide-y divide-border">
            {students.map((stu, idx) => {
              const cur = draft[stu.id] || 'present';
              const existingRec = state.attendanceRecords.find((r) => r.batchId === batchId && r.date === date && r.studentId === stu.id);
              const isAarav = stu.id === 'stu-12com-18';
              const isCursor = !sessionMeta.isLocked && idx === activeRowIdx;
              return (
                <div
                  key={stu.id}
                  onClick={() => setActiveRowIdx(idx)}
                  className={cn(
                    'px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer',
                    isCursor && 'bg-navy-50/70 dark:bg-gold/10 ring-1 ring-inset ring-navy/25 dark:ring-gold/30',
                    !isCursor && isAarav && 'bg-gold-50/35 dark:bg-gold/5'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn(
                      'h-8 w-8 rounded-md border flex items-center justify-center text-xs font-mono font-semibold shrink-0',
                      isCursor ? 'bg-navy text-white border-navy dark:bg-gold dark:text-navy-950' : 'bg-surface-muted border-border'
                    )}>
                      {String(stu.rollNo).padStart(2, '0')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-foreground">{stu.fullName}</span>
                        {isAarav && <Badge tone="gold" className="font-mono text-[10px]">DEMO WARD</Badge>}
                        {existingRec?.method === 'qr' && <Badge tone="info"><QrCode className="h-2.5 w-2.5" /> QR</Badge>}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono">{stu.admissionNo}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {statusButtons.map((btn) => {
                      const isSel = cur === btn.key;
                      return (
                        <button
                          key={btn.key}
                          type="button"
                          disabled={sessionMeta.isLocked}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveRowIdx(idx);
                            setDraft((prev) => ({ ...prev, [stu.id]: btn.key }));
                          }}
                          className={cn(
                            'px-2.5 py-1.5 text-[11px] font-medium rounded border transition-colors disabled:opacity-50 inline-flex items-center gap-1',
                            isSel ? btn.activeCls : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground'
                          )}
                        >
                          <span>{btn.label}</span>
                          <span className={cn('hidden sm:inline font-mono text-[9px] opacity-60', isSel && 'opacity-85')}>{btn.shortcut}</span>
                        </button>
                      );
                    })}
                    {sessionMeta.isLocked && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCorrTarget({ studentId: stu.id, prev: cur, recordId: existingRec?.id || `att-${sessionMeta.id}-${stu.id}` });
                          setCorrStatus(cur === 'absent' ? 'late' : 'absent');
                          setCorrReason('');
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Correct
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {tab === 'qr' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5">
            <CardHeader>
              <div>
                <div className="flex items-center gap-2">
                  <PulseDot colorClass={secondsLeft > 0 ? 'bg-verdigris text-verdigris h-1.5 w-1.5' : 'bg-oxide text-oxide h-1.5 w-1.5'} />
                  <CardTitle>Dynamic Rotating Session QR</CardTitle>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">Students scan to queue pending status — teacher verifies</p>
              </div>
              <Badge tone="navy" className="font-mono">{batch.code}</Badge>
            </CardHeader>
            <CardContent className="flex flex-col items-center text-center space-y-4">
              <QrScannerFrame size={186} expired={secondsLeft === 0}>
                <QRCodeSVG value={`BSA-ATTEND:${sessionMeta.id}:${activeQrToken}`} size={186} fgColor="#0E1A3F" />
              </QrScannerFrame>

              <div className="w-full max-w-[240px] space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-muted-foreground">EXPIRES IN</span>
                  <span className={cn('font-semibold tabular-nums', secondsLeft < 60 ? 'text-oxide' : 'text-navy dark:text-gold')}>
                    {mm}:{ss}
                  </span>
                </div>
                <ProgressBar value={(secondsLeft / 600) * 100} tone={secondsLeft < 60 ? 'danger' : 'gold'} />
                <div className="font-mono text-xs font-semibold text-foreground tracking-wider pt-1">{activeQrToken}</div>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="outline" size="sm" onClick={handleRotate}>
                  <RefreshCw className="h-3.5 w-3.5" /> Rotate Token
                </Button>
                <Button size="sm" onClick={simulateLiveScan} disabled={sessionMeta.isLocked || secondsLeft === 0}>
                  <Smartphone className="h-3.5 w-3.5" /> Simulate Student Scan
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Pending Verification Queue</CardTitle>
              <Badge tone={pendingForSession.length > 0 ? 'gold' : 'success'} className="font-mono">
                {pendingForSession.length} PENDING
              </Badge>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {pendingForSession.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
                  <p>Queue is clear. Click <strong>Simulate Student Scan</strong> on the left, or check in from the Student Portal.</p>
                </div>
              ) : (
                pendingForSession.map((scan) => (
                  <div key={scan.id} className="reveal-up p-3.5 rounded-md border border-border bg-surface-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-sm">
                        {scan.studentName} <span className="text-muted-foreground font-mono font-normal">#{String(scan.rollNo).padStart(2, '0')}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                        {formatRelativeTime(scan.scannedAt)} · {scan.deviceLabel} · {scan.token.slice(-6)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="success" size="sm" onClick={() => reviewPendingQrScan(scan.id, true)}>
                        <Check className="h-3.5 w-3.5" /> Verify Present
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => reviewPendingQrScan(scan.id, false)}>
                        <X className="h-3.5 w-3.5 text-oxide" /> Reject
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'biometric' && (
        <div className="space-y-4">
          <div className="rounded-md border border-navy-100 bg-navy-50/70 dark:bg-navy-800/40 px-4 py-3 text-xs text-navy dark:text-navy-100 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Integration-Ready Standby: Biometric & RFID hardware webhooks are pre-modeled for ZKTeco / Hikvision / NFC readers. No physical devices attached in sandbox mode.</span>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {state.biometricDevices.map((d) => (
              <Card key={d.id} className="p-4 space-y-2 text-xs card-tactile">
                <div className="flex justify-between items-start"><Cpu className="h-5 w-5 text-navy dark:text-gold" /><Badge tone="info" className="font-mono">{d.status}</Badge></div>
                <div className="font-semibold text-sm">{d.name}</div>
                <div className="text-muted-foreground">{d.location}</div>
                <div className="font-mono text-[11px]">{d.protocol}</div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Automated Parent Absence Notice"
        subtitle="Simulated WhatsApp / SMS copy triggered when a student is marked Absent"
        footer={<Button onClick={() => setPreviewOpen(false)}>Close Preview</Button>}
      >
        <div className="rounded-md border border-verdigris/30 bg-verdigris-50/60 dark:bg-emerald-950/30 p-4 text-xs whitespace-pre-line leading-relaxed text-foreground">
          {POLITE_TEMPLATES.absenceAlert({
            studentName: 'Aarav Gupta',
            subjectName: subject.name,
            batchName: batch.name,
            date: formatDateShort(date),
            status: 'absent',
          })}
        </div>
      </Modal>

      <Modal
        open={Boolean(corrTarget)}
        onClose={() => setCorrTarget(null)}
        title="Submit Correction Request"
        subtitle="Locked attendance edits require Director approval and remain audited"
        footer={
          <>
            <Button variant="outline" onClick={() => setCorrTarget(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!corrTarget || !corrReason.trim()) return;
              submitCorrectionRequest({
                recordId: corrTarget.recordId,
                studentId: corrTarget.studentId,
                batchId, subjectId, date,
                previousStatus: corrTarget.prev,
                requestedStatus: corrStatus,
                reason: corrReason.trim(),
              });
              setCorrTarget(null);
            }}>Submit to Admin</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <Label>Requested Status</Label>
            <Select value={corrStatus} onChange={(e) => setCorrStatus(e.target.value as AttendanceStatus)}>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="leave">On Leave</option>
              <option value="absent">Absent</option>
            </Select>
          </div>
          <div>
            <Label>Reason for Correction *</Label>
            <Input value={corrReason} onChange={(e) => setCorrReason(e.target.value)} placeholder="e.g. Medical note verified at front desk" />
          </div>
        </div>
      </Modal>
    </div>
  );
};
