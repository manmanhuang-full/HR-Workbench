import { useState } from 'react';
import { Plus, UsersRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { RECRUITING_STAGES, RECRUITING_STORAGE_KEY, initRecruitingCandidates } from '@/data/recruiting';
import type { IRecruitingCandidate, RecruitingStage } from '@/data/recruiting';

export default function RecruitingPage() {
  const [candidates, setCandidates] = useLocalStorage<IRecruitingCandidate[]>(RECRUITING_STORAGE_KEY, initRecruitingCandidates);
  const [open, setOpen] = useState(false);
  const [candidateName, setCandidateName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [source, setSource] = useState('');
  const [stage, setStage] = useState<RecruitingStage>('待聯絡');
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewer, setInterviewer] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [note, setNote] = useState('');

  const save = () => {
    if (!candidateName.trim() || !jobTitle.trim()) {
      toast.error('請輸入候選人與職缺');
      return;
    }
    const now = new Date().toISOString();
    setCandidates((prev) => [
      { id: `recruit_${Date.now()}`, candidateName: candidateName.trim(), jobTitle: jobTitle.trim(), source: source || undefined, stage, interviewDate: interviewDate || undefined, interviewer: interviewer || undefined, nextStep: nextStep || undefined, note: note || undefined, createdAt: now, updatedAt: now },
      ...prev,
    ]);
    setOpen(false);
    setCandidateName('');
    setJobTitle('');
    setSource('');
    setNextStep('');
    setNote('');
    toast.success('已新增候選人');
  };

  const moveStage = (id: string, nextStage: RecruitingStage) => {
    setCandidates((prev) => prev.map((candidate) => candidate.id === id ? { ...candidate, stage: nextStage, updatedAt: new Date().toISOString() } : candidate));
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div><h1 className="text-xl font-semibold">招募追蹤</h1><p className="mt-1 text-sm text-muted-foreground">用看板追候選人階段、面試時間、下一步；婉拒與人才庫分開管理。</p></div>
        <Button onClick={() => setOpen(true)} className="gap-1.5"><Plus className="size-4" />新增候選人</Button>
      </div>
      <div className="grid min-w-0 gap-4 xl:grid-cols-7">
        {RECRUITING_STAGES.map((stageName) => {
          const items = candidates.filter((candidate) => candidate.stage === stageName);
          return (
            <Card key={stageName} className="min-h-[360px]">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-sm">
                  {stageName}
                  <Badge variant="outline">{items.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((candidate) => (
                  <div key={candidate.id} className="rounded-md border border-border/70 bg-card p-3">
                    <div className="text-sm font-medium">{candidate.candidateName}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{candidate.jobTitle}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {candidate.source && <Badge variant="secondary">{candidate.source}</Badge>}
                      {candidate.interviewDate && <Badge variant="outline">{candidate.interviewDate}</Badge>}
                    </div>
                    {candidate.nextStep && <p className="mt-2 text-xs text-muted-foreground">下一步：{candidate.nextStep}</p>}
                    <Select value={candidate.stage} onValueChange={(value) => moveStage(candidate.id, value as RecruitingStage)}>
                      <SelectTrigger className="mt-3 h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>{RECRUITING_STAGES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                ))}
                {items.length === 0 && <div className="rounded-md border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">暫無候選人</div>}
              </CardContent>
            </Card>
          );
        })}
      </div>
      {candidates.length === 0 && <div className="rounded-md border border-dashed border-border py-10 text-center text-sm text-muted-foreground"><UsersRound className="mx-auto mb-3 size-8" />先新增第一位候選人，建立招募節奏。</div>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader><DialogTitle>新增候選人</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-2">
            <Field label="候選人"><Input value={candidateName} onChange={(e) => setCandidateName(e.target.value)} /></Field>
            <Field label="職缺"><Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} /></Field>
            <Field label="來源"><Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="104 / LinkedIn / 內推..." /></Field>
            <Field label="階段"><Select value={stage} onValueChange={(value) => setStage(value as RecruitingStage)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{RECRUITING_STAGES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></Field>
            <Field label="面試日期"><Input type="date" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} /></Field>
            <Field label="面試官"><Input value={interviewer} onChange={(e) => setInterviewer(e.target.value)} /></Field>
            <Field label="下一步"><Input value={nextStep} onChange={(e) => setNextStep(e.target.value)} /></Field>
            <div className="space-y-2 md:col-span-2"><Label>備註</Label><Textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          </div>
          <DialogFooter><Button variant="secondary" onClick={() => setOpen(false)}>取消</Button><Button onClick={save}>儲存</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
