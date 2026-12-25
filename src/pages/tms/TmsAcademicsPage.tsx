import React, { useState } from 'react';
import { BookOpen, FileDown, Play, Plus, Radio } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, CardContent, Input, Label, Modal, Select, Tabs, Textarea } from '@/components/ui';
import { useTms } from '@/store/TmsContext';
import { TMS_TODAY, TmsMediaItem } from '@/data/tmsSeed';
import { computeGrade } from '@/lib/utils';
import { toast } from 'sonner';

export const TmsAcademicsPage: React.FC = () => {
  const { state, addHomework, submitHomework, saveResult, addMediaItem } = useTms();
  const [tab, setTab] = useState('homework');
  const isStaff = state.activeRole === 'admin' || state.activeRole === 'teacher';
  const student = state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  // Homework modal
  const [hwOpen, setHwOpen] = useState(false);
  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('Accountancy');
  const [hwBatch, setHwBatch] = useState('batch-12-com');
  const [hwDue, setHwDue] = useState('2026-12-30');
  const [hwDesc, setHwDesc] = useState('');

  // Result modal
  const [resOpen, setResOpen] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resSub, setResSub] = useState('Accountancy');
  const [resMax, setResMax] = useState(50);
  const [resSampleMark, setResSampleMark] = useState(45);

  // Media modal
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mKind, setMKind] = useState<TmsMediaItem['kind']>('recording');
  const [mTitle, setMTitle] = useState('');
  const [mSub, setMSub] = useState('Accountancy');
  const [mBatch, setMBatch] = useState('batch-12-com');
  const [mDesc, setMDesc] = useState('');

  const [watching, setWatching] = useState<TmsMediaItem | null>(null);

  const visibleHw = isStaff ? state.homework : state.homework.filter((h) => h.batchId === student.batchId);
  const visibleResults = isStaff ? state.results : state.results.filter((r) => r.batchId === student.batchId);
  const visibleMedia = isStaff ? state.media : state.media.filter((m) => m.batchId === student.batchId);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Classes 11 & 12 · Learning & Assessments"
        title="Homework, Marks & Missed-Class Video"
        description="Everything students and parents need after class — homework, results, live join link, recorded backup videos, and PDF notes."
        actions={
          isStaff && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setMediaOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Add Video / Notes
              </Button>
              <Button variant="outline" size="sm" onClick={() => setResOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Publish Test
              </Button>
              <Button size="sm" onClick={() => setHwOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Assign HW
              </Button>
            </div>
          )
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'homework', label: 'Homework', count: visibleHw.length },
          { key: 'results', label: 'Marks & Results', count: visibleResults.length },
          { key: 'media', label: 'Live Video, Missed & Notes', count: visibleMedia.length },
        ]}
      />

      {tab === 'homework' && (
        <div className="space-y-3">
          {visibleHw.map((h) => {
            const batch = state.batches.find((b) => b.id === h.batchId);
            const sub = state.submissions.find((x) => x.homeworkId === h.id && x.studentId === student.id);
            return (
              <Card key={h.id} className="p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <BookOpen className="h-4 w-4 text-navy dark:text-gold" />
                    <span className="font-semibold text-sm">{h.title}</span>
                    <Badge tone="navy">{batch?.code}</Badge>
                    <Badge tone="gold">{h.subject}</Badge>
                  </div>
                  <p className="text-muted-foreground">{h.instructions}</p>
                  <div className="text-[11px] text-muted-foreground">By {h.teacherName} · Due {h.dueDate}{h.attachment ? ` · ${h.attachment}` : ''}</div>
                </div>
                {state.activeRole === 'student' && (
                  sub?.submitted ? (
                    <Badge tone="success">Submitted</Badge>
                  ) : (
                    <Button size="sm" onClick={() => submitHomework(h.id, student.id, 'Completed in notebook.')}>
                      Mark Submitted
                    </Button>
                  )
                )}
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'results' && (
        <div className="space-y-3">
          {visibleResults.map((r) => {
            const batch = state.batches.find((b) => b.id === r.batchId);
            const vals = Object.values(r.marks);
            const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length / r.maxMarks) * 100) : 0;
            const myScore = r.marks[student.id];
            const myPct = myScore !== undefined ? Math.round((myScore / r.maxMarks) * 100) : 0;
            const g = computeGrade(myPct);
            return (
              <Card key={r.id} className="p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{r.testTitle}</span>
                    <Badge tone="navy">{batch?.code}</Badge>
                    <Badge tone="gold">{r.subject}</Badge>
                  </div>
                  <div className="text-muted-foreground mt-1">Date: {r.date} · Max Marks: {r.maxMarks} · Batch Avg: {avg}%</div>
                </div>
                {!isStaff && myScore !== undefined ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-display text-lg font-bold tabular-nums">{myScore} / {r.maxMarks}</span>
                    <Badge tone={g.passed ? 'success' : 'danger'}>{myPct}% · {g.grade}</Badge>
                  </div>
                ) : (
                  <Badge tone="success">Published ({vals.length} students)</Badge>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'media' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleMedia.map((m) => {
            const batch = state.batches.find((b) => b.id === m.batchId);
            return (
              <Card key={m.id}>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={m.kind === 'live' ? 'danger' : m.kind === 'recording' ? 'gold' : 'info'}>
                      {m.kind === 'live' ? 'Live Class' : m.kind === 'recording' ? 'Missed Class Video' : 'Notes PDF'}
                    </Badge>
                    <Badge tone="navy">{batch?.code}</Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{m.title}</h3>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{m.subject} · {m.teacherName} · {m.timingOrSize}</div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{m.description}</p>
                  <Button
                    size="sm"
                    variant={m.kind === 'live' ? 'danger' : 'outline'}
                    className="w-full"
                    onClick={() => {
                      if (m.kind === 'notes') toast.success(`Downloaded sample PDF: ${m.title}`);
                      else setWatching(m);
                    }}
                  >
                    {m.kind === 'live' ? <Radio className="h-3.5 w-3.5" /> : m.kind === 'notes' ? <FileDown className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {m.linkLabel}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Preview Player Modal */}
      <Modal
        open={Boolean(watching)}
        onClose={() => setWatching(null)}
        title={watching?.title || ''}
        subtitle="Demo preview — real video stream / Meet link connects on Go-Live"
        footer={<Button onClick={() => setWatching(null)}>Close</Button>}
      >
        <div className="rounded-lg bg-[#1E2640] text-white p-10 text-center space-y-2">
          <Play className="h-10 w-10 text-gold mx-auto" />
          <div className="font-display text-lg font-bold">{watching?.kind === 'live' ? 'Live Class Room (Preview)' : 'Recorded Backup Lecture (Sample)'}</div>
          <p className="text-xs text-slate-300 max-w-md mx-auto">{watching?.description}</p>
        </div>
      </Modal>

      {/* Add Homework Modal */}
      <Modal
        open={hwOpen}
        onClose={() => setHwOpen(false)}
        title="Assign Homework"
        footer={
          <>
            <Button variant="outline" onClick={() => setHwOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!hwTitle.trim()) return;
              addHomework({ title: hwTitle, subject: hwSubject, batchId: hwBatch, dueDate: hwDue, instructions: hwDesc || 'Complete neatly in notebook.', attachment: 'Worksheet.pdf' });
              setHwTitle(''); setHwDesc(''); setHwOpen(false);
            }}>Assign</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div><Label>Title *</Label><Input value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Subject</Label><Input value={hwSubject} onChange={(e) => setHwSubject(e.target.value)} /></div>
            <div><Label>Due Date</Label><Input type="date" value={hwDue} onChange={(e) => setHwDue(e.target.value)} /></div>
          </div>
          <div><Label>Batch</Label><Select value={hwBatch} onChange={(e) => setHwBatch(e.target.value)}>{state.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></div>
          <div><Label>Instructions</Label><Textarea value={hwDesc} onChange={(e) => setHwDesc(e.target.value)} /></div>
        </div>
      </Modal>

      {/* Publish Result Modal */}
      <Modal
        open={resOpen}
        onClose={() => setResOpen(false)}
        title="Quick Publish Test Result"
        footer={
          <>
            <Button variant="outline" onClick={() => setResOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!resTitle.trim()) return;
              const marks = Object.fromEntries(
                state.students.filter((s) => s.batchId === 'batch-12-com').map((s) => [s.id, s.id === 'tms-stu-18' ? Number(resSampleMark) : Math.max(15, Math.min(Number(resMax), Number(resSampleMark) - (s.rollNo % 10)))])
              );
              saveResult({ testTitle: resTitle, subject: resSub, batchId: 'batch-12-com', maxMarks: Number(resMax), marks });
              setResTitle(''); setResOpen(false);
            }}>Publish</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Label>Test Title *</Label><Input value={resTitle} onChange={(e) => setResTitle(e.target.value)} placeholder="e.g. Unit Test 3 — Shares" /></div>
          <div><Label>Subject</Label><Input value={resSub} onChange={(e) => setResSub(e.target.value)} /></div>
          <div><Label>Max Marks</Label><Input type="number" value={resMax} onChange={(e) => setResMax(Number(e.target.value))} /></div>
          <div className="col-span-2"><Label>Aarav Gupta Marks (demo preview)</Label><Input type="number" value={resSampleMark} onChange={(e) => setResSampleMark(Number(e.target.value))} /></div>
        </div>
      </Modal>

      {/* Add Media Modal */}
      <Modal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        title="Add Live Link, Missed Video, or Notes"
        footer={
          <>
            <Button variant="outline" onClick={() => setMediaOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!mTitle.trim()) return;
              addMediaItem({
                kind: mKind, title: mTitle, subject: mSub, batchId: mBatch, date: TMS_TODAY,
                timingOrSize: mKind === 'notes' ? '1.8 MB PDF' : mKind === 'live' ? '06:00 PM – 07:00 PM' : '40 min (Sample)',
                teacherName: 'Ashish Rathi', description: mDesc || 'Uploaded for students who missed class.',
                linkLabel: mKind === 'notes' ? 'Download Notes (Demo)' : mKind === 'live' ? 'Join Live (Demo)' : 'Watch Video (Sample)',
                status: mKind === 'live' ? 'live' : 'ready',
              });
              setMTitle(''); setMDesc(''); setMediaOpen(false);
            }}>Save</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <Label>Type</Label>
            <Select value={mKind} onChange={(e) => setMKind(e.target.value as TmsMediaItem['kind'])}>
              <option value="recording">Missed Class Video (Backup)</option>
              <option value="notes">Notes PDF</option>
              <option value="live">Live Class Link</option>
            </Select>
          </div>
          <div><Label>Title *</Label><Input value={mTitle} onChange={(e) => setMTitle(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Subject</Label><Input value={mSub} onChange={(e) => setMSub(e.target.value)} /></div>
            <div><Label>Batch</Label><Select value={mBatch} onChange={(e) => setMBatch(e.target.value)}>{state.batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</Select></div>
          </div>
          <div><Label>Description</Label><Textarea value={mDesc} onChange={(e) => setMDesc(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
};
