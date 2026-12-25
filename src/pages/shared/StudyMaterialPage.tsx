import React, { useState } from 'react';
import { Download, FileText, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, Button, Card, Input, Label, Modal, Select } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { StudyMaterial } from '@/types/domain';
import { formatDateShort } from '@/lib/utils';

export const StudyMaterialPage: React.FC = () => {
  const { state, addStudyMaterial, incrementMaterialDownload } = useApp();
  const role = state.session?.role || 'student';
  const canUpload = role === 'admin' || role === 'teacher';

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('sub-12-acc');
  const [type, setType] = useState<StudyMaterial['type']>('PDF Notes');
  const [sizeLabel, setSizeLabel] = useState('2.1 MB');

  const items = state.studyMaterials.filter((m) => {
    if (typeFilter !== 'all' && m.type !== typeFilter) return false;
    const q = search.trim().toLowerCase();
    return !q || m.title.toLowerCase().includes(q) || m.uploadedBy.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Library & Resources"
        title="Study Material Repository"
        description="Structured notes, formula sheets, worksheets, and CBSE past-year question papers."
        actions={
          canUpload && (
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Resource
            </Button>
          )
        }
      />

      <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes, formulas, PYQs..." />
        </div>
        <Select className="sm:w-44" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All Types</option>
          {['PDF Notes', 'Formula Sheet', 'PYQ Paper', 'Presentation', 'Worksheet'].map((t) => <option key={t}>{t}</option>)}
        </Select>
      </Card>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((m) => {
          const sub = state.subjects.find((s) => s.id === m.subjectId);
          return (
            <Card key={m.id} className="p-4 flex flex-col justify-between gap-3 text-xs">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="h-9 w-9 rounded-md bg-navy-50 dark:bg-gold/15 flex items-center justify-center text-navy dark:text-gold shrink-0">
                    <FileText className="h-4 w-4" />
                  </div>
                  <Badge tone="gold">{m.type}</Badge>
                </div>
                <h3 className="font-semibold text-sm text-foreground">{m.title}</h3>
                <div className="text-muted-foreground">
                  {sub?.name} · Class {m.classLevel} · {m.sizeLabel}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-border">
                <span className="text-[11px] text-muted-foreground">{m.uploadedBy} · {formatDateShort(m.uploadedAt)}</span>
                <Button variant="outline" size="sm" onClick={() => incrementMaterialDownload(m.id)}>
                  <Download className="h-3.5 w-3.5" /> {m.downloads}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Study Resource"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              if (!title.trim()) return;
              const sub = state.subjects.find((s) => s.id === subjectId);
              addStudyMaterial({
                title: title.trim(), subjectId, classLevel: sub?.classLevel || 12,
                type, sizeLabel, uploadedBy: state.session?.name || 'Faculty',
              });
              setTitle('');
              setOpen(false);
            }}>Publish Resource</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div><Label>Resource Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chapter 5 Quick Revision PDF" /></div>
          <div>
            <Label>Subject</Label>
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {state.subjects.map((s) => <option key={s.id} value={s.id}>{s.name} (Cl {s.classLevel})</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Type</Label>
              <Select value={type} onChange={(e) => setType(e.target.value as StudyMaterial['type'])}>
                {['PDF Notes', 'Formula Sheet', 'PYQ Paper', 'Presentation', 'Worksheet'].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </div>
            <div><Label>File Size Label</Label><Input value={sizeLabel} onChange={(e) => setSizeLabel(e.target.value)} /></div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
