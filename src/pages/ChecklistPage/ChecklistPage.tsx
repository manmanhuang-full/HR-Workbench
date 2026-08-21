import { useMemo, useState } from 'react';
import { ClipboardCheck, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { CHECKLIST_STORAGE_KEY, createChecklistFromSop, initChecklistList } from '@/data/checklist';
import type { IChecklist } from '@/data/checklist';
import { SOP_STORAGE_KEY, initSopList } from '@/data/sop-init';
import type { ISop } from '@/data/sop';
import { checklistProgress } from '@/lib/hrMetrics';

export default function ChecklistPage() {
  const [checklists, setChecklists] = useLocalStorage<IChecklist[]>(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [sops] = useLocalStorage<ISop[]>(SOP_STORAGE_KEY, initSopList);
  const [selectedId, setSelectedId] = useState<string | null>(checklists[0]?.id || null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sopId, setSopId] = useState(sops[0]?.id || '');
  const [employeeName, setEmployeeName] = useState('');
  const [dueDate, setDueDate] = useState('');

  const selected = checklists.find((item) => item.id === selectedId) || checklists[0];
  const activeCount = checklists.filter((item) => item.status !== 'done').length;

  const sorted = useMemo(
    () =>
      [...checklists].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      }),
    [checklists],
  );

  const createFromSop = () => {
    const sop = sops.find((item) => item.id === sopId);
    if (!sop) {
      toast.error('請先選擇 SOP');
      return;
    }
    const checklist = {
      ...createChecklistFromSop(sop),
      employeeName: employeeName || undefined,
      dueDate: dueDate || undefined,
    };
    setChecklists((prev) => [checklist, ...prev]);
    setSelectedId(checklist.id);
    setDialogOpen(false);
    setEmployeeName('');
    setDueDate('');
    toast.success('已產生流程檢查清單');
  };

  const toggleItem = (checklistId: string, itemId: string) => {
    setChecklists((prev) =>
      prev.map((checklist) => {
        if (checklist.id !== checklistId) return checklist;
        const items = checklist.items.map((item) =>
          item.id === itemId
            ? { ...item, done: !item.done, doneAt: !item.done ? new Date().toISOString() : undefined }
            : item,
        );
        const allDone = items.every((item) => item.done);
        return {
          ...checklist,
          items,
          status: allDone ? 'done' : 'active',
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  };

  const deleteChecklist = (id: string) => {
    setChecklists((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
    toast.success('已刪除清單');
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">流程檢查清單</h1>
          <p className="mt-1 text-sm text-muted-foreground">把 SOP 變成可勾選、可追蹤、可確認文件是否收齊的執行清單。</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-1.5">
          <Plus className="size-4" />
          從 SOP 產生
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              清單列表
              <Badge variant="outline">進行中 {activeCount}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sorted.map((checklist) => {
              const progress = checklistProgress(checklist);
              return (
                <button
                  key={checklist.id}
                  onClick={() => setSelectedId(checklist.id)}
                  className={`w-full rounded-md border px-3 py-3 text-left transition-colors hover:bg-accent ${selected?.id === checklist.id ? 'border-primary/40 bg-accent' : 'border-border/70 bg-card'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{checklist.title}</div>
                      <div className="mt-1 text-xs text-muted-foreground">{checklist.employeeName || '未指定對象'} · {progress.done}/{progress.total}</div>
                    </div>
                    <Badge variant={checklist.status === 'done' ? 'secondary' : 'outline'}>{checklist.status === 'done' ? '完成' : `${progress.percent}%`}</Badge>
                  </div>
                  <Progress value={progress.percent} className="mt-3 h-2" />
                </button>
              );
            })}
            {sorted.length === 0 && (
              <div className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                還沒有清單，先從 SOP 產生一份。
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between gap-3 text-base">
              {selected ? selected.title : '清單內容'}
              {selected && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-8">
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>刪除這份檢查清單？</AlertDialogTitle>
                      <AlertDialogDescription>清單與勾選狀態會被移除，原本 SOP 不受影響。</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteChecklist(selected.id)}>刪除</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selected ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">{selected.category}</Badge>
                  {selected.employeeName && <Badge variant="outline">{selected.employeeName}</Badge>}
                  {selected.dueDate && <Badge variant="outline">截止 {selected.dueDate}</Badge>}
                </div>
                {selected.items.map((item, index) => (
                  <div key={item.id} className="rounded-md border border-border/70 p-4">
                    <div className="flex items-start gap-3">
                      <Checkbox checked={item.done} onCheckedChange={() => toggleItem(selected.id, item.id)} className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className={item.done ? 'text-sm font-medium text-muted-foreground line-through' : 'text-sm font-medium'}>
                          {index + 1}. {item.title}
                        </div>
                        {item.description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>}
                        {item.requiredFiles.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {item.requiredFiles.map((file) => (
                              <Badge key={file} variant="outline" className="text-[11px]">{file}</Badge>
                            ))}
                          </div>
                        )}
                        {(item.attention || item.pitfalls) && (
                          <div className="mt-3 grid gap-2 text-xs text-muted-foreground md:grid-cols-2">
                            {item.attention && <div className="rounded-md bg-accent px-3 py-2">注意：{item.attention}</div>}
                            {item.pitfalls && <div className="rounded-md bg-warning/10 px-3 py-2 text-warning-foreground">提醒：{item.pitfalls}</div>}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border py-16 text-center">
                <ClipboardCheck className="mb-3 size-8 text-muted-foreground" />
                <div className="text-sm font-medium">尚未選擇清單</div>
                <div className="mt-1 text-xs text-muted-foreground">從左側選擇，或由 SOP 產生新清單。</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>從 SOP 產生檢查清單</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>SOP</Label>
              <Select value={sopId} onValueChange={setSopId}>
                <SelectTrigger><SelectValue placeholder="選擇 SOP" /></SelectTrigger>
                <SelectContent>
                  {sops.map((sop) => <SelectItem key={sop.id} value={sop.id}>{sop.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label>對象姓名</Label>
                <Input value={employeeName} onChange={(event) => setEmployeeName(event.target.value)} placeholder="例如：王小明" />
              </div>
              <div className="space-y-2">
                <Label>截止日期</Label>
                <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={createFromSop}>產生清單</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
