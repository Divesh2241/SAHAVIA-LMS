import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Download,
  History,
  ShieldCheck,
  Sliders,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { AttendanceBadge } from '@/components/shared/StatusBadge';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar, Switch, Tabs } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { exportToCsv, formatDateShort, formatRelativeTime, TODAY_ISO } from '@/lib/utils';

export const AttendanceAdminPage: React.FC = () => {
  const { state, reviewCorrectionRequest, updateAttendanceRules, getStudentAttendanceStats } = useApp();
  const [tab, setTab] = useState('overview');

  const batchSummary = useMemo(() => {
    return state.batches.map((b) => {
      const todayRecs = state.attendanceRecords.filter((r) => r.batchId === b.id && r.date === TODAY_ISO);
      const present = todayRecs.filter((r) => r.status === 'present').length;
      const late = todayRecs.filter((r) => r.status === 'late').length;
      const absent = todayRecs.filter((r) => r.status === 'absent').length;
      const pct = todayRecs.length ? Math.round(((present + late) / todayRecs.length) * 100) : 0;
      const sess = state.attendanceSessions.find((s) => s.batchId === b.id && s.date === TODAY_ISO);
      return { batch: b, present, late, absent, total: todayRecs.length, pct, locked: sess?.isLocked ?? false };
    });
  }, [state.batches, state.attendanceRecords, state.attendanceSessions]);

  const lowRisk = useMemo(() => {
    return state.students
      .map((s) => ({ student: s, stats: getStudentAttendanceStats(s.id) }))
      .filter((x) => x.stats.percent < 75)
      .sort((a, b) => a.stats.percent - b.stats.percent);
  }, [state.students, getStudentAttendanceStats]);

  const todayAll = state.attendanceRecords.filter((r) => r.date === TODAY_ISO);
  const qrCount = state.attendanceRecords.filter((r) => r.method === 'qr').length;
  const pendingCorr = state.attendanceCorrections.filter((c) => c.status === 'pending').length;

  const exportAttendance = () => {
    exportToCsv(
      'bs-academy-attendance-summary.csv',
      state.students.map((s) => {
        const st = getStudentAttendanceStats(s.id);
        const b = state.batches.find((x) => x.id === s.batchId);
        return {
          AdmissionNo: s.admissionNo,
          Name: s.fullName,
          Batch: b?.name || '',
          TotalSessions: st.total,
          Present: st.present,
          Late: st.late,
          Absent: st.absent,
          Leave: st.leave,
          AttendancePct: `${st.percent}%`,
        };
      })
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations · Attendance Intelligence Engine"
        title="Campus Attendance Control"
        description="Monitor batch attendance, approve correction requests, configure automated parent alerts, and inspect biometric/RFID integration readiness."
        actions={
          <Button variant="outline" size="sm" onClick={exportAttendance}>
            <Download className="h-3.5 w-3.5" /> Export Attendance CSV
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Today Campus Rate"
          value={`${todayAll.length ? Math.round((todayAll.filter((r) => r.status === 'present' || r.status === 'late').length / todayAll.length) * 100) : 0}%`}
          hint={`${todayAll.filter((r) => r.status === 'absent').length} absent today`}
          accent="success"
        />
        <StatCard
          label="QR-Verified Entries"
          value={qrCount}
          hint="Across recent sessions"
          accent="navy"
        />
        <StatCard
          label="Pending Corrections"
          value={pendingCorr}
          hint="Awaiting Admin decision"
          accent={pendingCorr > 0 ? 'gold' : 'success'}
        />
        <StatCard
          label="Below 75% Threshold"
          value={lowRisk.length}
          hint={`${lowRisk.filter((x) => x.stats.percent < 65).length} critically below 65%`}
          accent="danger"
        />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'overview', label: 'Today & At-Risk', count: batchSummary.length },
          { key: 'corrections', label: 'Correction Requests', count: pendingCorr },
          { key: 'rules', label: 'Alert Rules' },
          { key: 'biometric', label: 'Biometric / RFID Ready', count: state.biometricDevices.length },
          { key: 'logs', label: 'Audit Logs', count: state.auditLogs.length },
        ]}
      />

      {tab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Batch-Wise Snapshot — {formatDateShort(TODAY_ISO)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {batchSummary.map(({ batch, present, late, absent, total, pct, locked }) => (
                <div key={batch.id} className="space-y-1.5 border-b border-border/60 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{batch.name}</span>
                      <Badge tone={locked ? 'success' : 'warning'}>{locked ? 'Locked' : 'Open'}</Badge>
                    </div>
                    <span className="tabular-nums font-semibold">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} tone={pct >= 88 ? 'success' : pct >= 75 ? 'gold' : 'danger'} />
                  <div className="flex gap-4 text-[11px] text-muted-foreground tabular-nums">
                    <span>Present: <strong className="text-emerald-700">{present}</strong></span>
                    <span>Late: <strong className="text-amber-700">{late}</strong></span>
                    <span>Absent: <strong className="text-red-700">{absent}</strong></span>
                    <span>Total: {total}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Low Attendance Watchlist (&lt;75%)</CardTitle>
              <Badge tone="danger">{lowRisk.length} Students</Badge>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {lowRisk.map(({ student, stats }) => {
                const batch = state.batches.find((b) => b.id === student.batchId);
                return (
                  <div key={student.id} className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-surface-muted/30 text-xs">
                    <div>
                      <div className="font-semibold">{student.fullName}</div>
                      <div className="text-[11px] text-muted-foreground">{batch?.code} · Roll #{student.rollNo} · {stats.absent} absences</div>
                    </div>
                    <Badge tone={stats.percent < 65 ? 'danger' : 'warning'}>{stats.percent}%</Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'corrections' && (
        <Card className="divide-y divide-border">
          {state.attendanceCorrections.map((c) => {
            const stu = state.students.find((s) => s.id === c.studentId);
            const sub = state.subjects.find((s) => s.id === c.subjectId);
            return (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{stu?.fullName || c.studentId}</span>
                    <Badge tone="navy">{sub?.name}</Badge>
                    <span className="text-muted-foreground">{formatDateShort(c.date)}</span>
                    <Badge tone={c.status === 'approved' ? 'success' : c.status === 'rejected' ? 'danger' : 'warning'}>
                      {c.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <AttendanceBadge status={c.previousStatus} /> → <AttendanceBadge status={c.requestedStatus} />
                  </div>
                  <p className="text-muted-foreground"><strong>Reason ({c.requestedBy}):</strong> {c.reason}</p>
                </div>
                {c.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="success" size="sm" onClick={() => reviewCorrectionRequest(c.id, true)}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => reviewCorrectionRequest(c.id, false)}>
                      <XCircle className="h-3.5 w-3.5 text-red-600" /> Reject
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      )}

      {tab === 'rules' && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-navy dark:text-gold" />
              <CardTitle>Automated Parent Alert Triggers</CardTitle>
            </div>
            <Badge tone="gold">Simulated in Demo</Badge>
          </CardHeader>
          <CardContent className="divide-y divide-border text-xs">
            {[
              { key: 'alertOnFirstAbsence', title: 'Alert on First Absence', desc: 'Send polite WhatsApp/SMS notice immediately when marked absent.' },
              { key: 'alertOnConsecutiveAbsence', title: 'Consecutive Absence Escalation', desc: `Notify parent and director after ${state.attendanceRules.consecutiveThreshold} consecutive absences.` },
              { key: 'alertOnRepeatedAbsence', title: 'Repeated Monthly Absence', desc: `Flag student after ${state.attendanceRules.repeatedMonthlyThreshold} absences within 30 days.` },
              { key: 'alertBelow75', title: 'Attendance Below 75% Warning', desc: 'Automatic board-eligibility caution notice.' },
              { key: 'alertBelow65', title: 'Critical Attendance Below 65%', desc: 'Escalate to parent meeting request.' },
            ].map((rule) => (
              <div key={rule.key} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-foreground">{rule.title}</div>
                  <div className="text-muted-foreground mt-0.5">{rule.desc}</div>
                </div>
                <Switch
                  checked={Boolean(state.attendanceRules[rule.key as keyof typeof state.attendanceRules])}
                  onChange={(v) => updateAttendanceRules({ [rule.key]: v })}
                  label={rule.title}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === 'biometric' && (
        <div className="space-y-4">
          <div className="rounded-md border border-sky-200 bg-sky-50/80 dark:bg-sky-950/30 dark:border-sky-800/60 px-4 py-3 text-xs text-sky-900 dark:text-sky-200 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span><strong>Integration-Ready Architecture (No Live Hardware Connected):</strong> Endpoints are pre-modeled for ZKTeco TCP/IP, RFID 13.56MHz readers, and Hikvision webhooks. Hardware displays in standby mode during demo.</span>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {state.biometricDevices.map((d) => (
              <Card key={d.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <Cpu className="h-5 w-5 text-navy dark:text-gold shrink-0" />
                  <Badge tone={d.status === 'demo-standby' ? 'info' : 'neutral'}>{d.status}</Badge>
                </div>
                <div className="font-semibold text-sm">{d.name}</div>
                <div className="text-muted-foreground">{d.location}</div>
                <div className="pt-1 border-t border-border space-y-1">
                  <div>Protocol: <strong>{d.protocol}</strong></div>
                  <div>Mapped Rooms: {d.mappedRooms.join(', ')}</div>
                  <div className="text-muted-foreground">Last Ping: {formatRelativeTime(d.lastHeartbeat)}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <Card className="divide-y divide-border">
          {state.auditLogs.map((log) => (
            <div key={log.id} className="px-4 py-3 flex items-start justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <History className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{log.actorName}</span>
                    <Badge tone="navy" className="text-[10px]">{log.action}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-0.5">{log.details}</p>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">{formatRelativeTime(log.createdAt)}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
