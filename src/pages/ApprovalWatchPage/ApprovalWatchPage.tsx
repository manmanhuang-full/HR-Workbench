import { useMemo, useState } from 'react';
import { BellRing, Check, Plus, Search, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  APPROVAL_CHECKS_STORAGE_KEY,
  APPROVAL_PEOPLE_STORAGE_KEY,
  APPROVAL_QUEUE_STORAGE_KEY,
  initApprovalChecks,
  initApprovalPeople,
} from '@/data/approvalWatch';
import type { IApprovalCheck, IApprovalPerson } from '@/data/approvalWatch';

export default function ApprovalWatchPage() {
  const [people, setPeople] = useLocalStorage<IApprovalPerson[]>(
    APPROVAL_PEOPLE_STORAGE_KEY,
    initApprovalPeople,
  );
  const [checks, setChecks] = useLocalStorage<IApprovalCheck[]>(
    APPROVAL_CHECKS_STORAGE_KEY,
    initApprovalChecks,
  );
  const [queueIds, setQueueIds] = useLocalStorage<string[]>(
    APPROVAL_QUEUE_STORAGE_KEY,
    [],
  );
  const [keyword, setKeyword] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formNeedsValson, setFormNeedsValson] = useState(false);
  const [formNeedsMiles, setFormNeedsMiles] = useState(false);

  const filteredPeople = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return people;
    return people.filter((person) => {
      const matchesName = person.name.toLowerCase().includes(kw);
      const matchesValson = person.needsValson && 'valson'.includes(kw);
      const matchesMiles = person.needsMiles && 'miles'.includes(kw);
      return matchesName || matchesValson || matchesMiles;
    });
  }, [keyword, people]);

  const queuePeople = useMemo(
    () => people.filter((person) => queueIds.includes(person.id)),
    [people, queueIds],
  );

  const checkMap = useMemo(
    () => new Map(checks.map((item) => [item.personId, item])),
    [checks],
  );

  const watchPeople = queuePeople.filter(
    (person) => (person.needsValson || person.needsMiles) && !checkMap.get(person.id)?.checked,
  );

  const toggleSelect = (id: string) => {
    const exists = queueIds.includes(id);
    setQueueIds((prev) => (exists ? prev.filter((item) => item !== id) : [...prev, id]));
    if (!exists) {
      setChecks((prev) => prev.filter((item) => item.personId !== id));
    }
  };

  const toggleCheck = (personId: string) => {
    setChecks((prev) => {
      const existing = prev.find((item) => item.personId === personId);
      if (existing) {
        return prev.map((item) =>
          item.personId === personId
            ? {
                ...item,
                checked: !item.checked,
                checkedAt: !item.checked ? new Date().toISOString() : undefined,
              }
            : item,
        );
      }
      return [...prev, { personId, checked: true, checkedAt: new Date().toISOString() }];
    });
    setQueueIds((prev) => prev.filter((id) => id !== personId));
  };

  const openCreate = () => {
    setFormName('');
    setFormNeedsValson(false);
    setFormNeedsMiles(false);
    setDialogOpen(true);
  };

  const savePerson = () => {
    if (!formName.trim()) {
      toast.error('請輸入同仁姓名');
      return;
    }
    const person: IApprovalPerson = {
      id: `approval_${Date.now()}`,
      name: formName.trim(),
      needsValson: formNeedsValson,
      needsMiles: formNeedsMiles,
      updatedAt: new Date().toISOString(),
    };
    setPeople((prev) => [person, ...prev]);
    setDialogOpen(false);
    toast.success('已新增簽核對照');
  };

  const deletePerson = (id: string) => {
    setPeople((prev) => prev.filter((person) => person.id !== id));
    setQueueIds((prev) => prev.filter((personId) => personId !== id));
    setChecks((prev) => prev.filter((check) => check.personId !== id));
    toast.success('已刪除對照資料');
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">簽核提醒</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            選出同仁後，自動列出需要 VALSON 或 MILES 留意的簽核名單。
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" />
          新增同仁
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric label="已選同仁" value={queuePeople.length} />
        <Metric label="需留意" value={watchPeople.length} />
        <Metric label="VALSON" value={watchPeople.filter((person) => person.needsValson).length} />
        <Metric label="MILES" value={watchPeople.filter((person) => person.needsMiles).length} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">選擇同仁</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜尋同仁姓名..."
                className="pl-9"
              />
            </div>
            <div className="max-h-[560px] space-y-2 overflow-auto pr-1">
              {filteredPeople.map((person) => (
                <div
                  key={person.id}
                  className={`rounded-md border p-3 transition-colors ${
                    queueIds.includes(person.id)
                      ? 'border-primary/40 bg-accent'
                      : 'border-border/70 bg-card'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={queueIds.includes(person.id)}
                      onCheckedChange={() => toggleSelect(person.id)}
                      className="mt-1"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSelect(person.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-sm font-medium">{person.name}</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {person.needsValson && <WatchBadge name="VALSON" />}
                        {person.needsMiles && <WatchBadge name="MILES" />}
                        {!person.needsValson && !person.needsMiles && (
                          <Badge variant="outline" className="text-[11px]">不需特別留意</Badge>
                        )}
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => deletePerson(person.id)}
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredPeople.length === 0 && (
                <div className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                  找不到同仁，可先新增一筆對照資料。
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BellRing className="size-4 text-primary" />
              待確認留意清單
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {watchPeople.map((person) => {
              return (
                <div
                  key={person.id}
                  className="rounded-md border border-border/70 bg-card p-4"
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={false}
                      onCheckedChange={() => toggleCheck(person.id)}
                      className="mt-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="text-sm font-medium">{person.name}</div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {person.needsValson && <WatchBadge name="VALSON" />}
                        {person.needsMiles && <WatchBadge name="MILES" />}
                        <Badge variant="secondary" className="gap-1 text-[11px]">
                          <Check className="size-3" />
                          勾選後移除
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {queuePeople.length > 0 && watchPeople.length === 0 && (
              <div className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                目前沒有待確認的 VALSON / MILES 留意項目，已確認的會自動從這裡移除。
              </div>
            )}
            {queuePeople.length === 0 && (
              <div className="rounded-md border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
                先在左側勾選同仁，這裡會保留需留意名單直到你打勾確認。
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>新增簽核對照</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-2">
            <Field label="同仁姓名">
              <Input value={formName} onChange={(event) => setFormName(event.target.value)} />
            </Field>
            <div className="space-y-2">
              <Label>需留意主管</Label>
              <div className="flex h-10 items-center gap-4 rounded-md border border-border px-3">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={formNeedsValson} onCheckedChange={(checked) => setFormNeedsValson(Boolean(checked))} />
                  VALSON
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={formNeedsMiles} onCheckedChange={(checked) => setFormNeedsMiles(Boolean(checked))} />
                  MILES
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={savePerson}>儲存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WatchBadge({ name }: { name: 'VALSON' | 'MILES' }) {
  return (
    <Badge
      variant="secondary"
      className={
        name === 'VALSON'
          ? 'border border-amber-700 bg-amber-700 text-white shadow-sm'
          : 'border border-stone-700 bg-stone-700 text-white shadow-sm'
      }
    >
      <Star className="mr-1 size-3" />
      {name}
    </Badge>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-2xl font-semibold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
