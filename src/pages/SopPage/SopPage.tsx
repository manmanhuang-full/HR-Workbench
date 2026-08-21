import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, ListTodo, ChevronRight, ClipboardCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SOP_CATEGORIES, initSopList, SOP_STORAGE_KEY } from '@/data/sop-init';
import type { ISop, ISopStep } from '@/data/sop';
import { TODO_STORAGE_KEY, initTodoList } from '@/data/todo';
import type { ITodo } from '@/data/todo';
import { CHECKLIST_STORAGE_KEY, createChecklistFromSop, initChecklistList } from '@/data/checklist';
import type { IChecklist } from '@/data/checklist';

export default function SopPage() {
  const navigate = useNavigate();
  const [sops, setSops] = useLocalStorage<ISop[]>(SOP_STORAGE_KEY, initSopList);
  const [todos, setTodos] = useLocalStorage<ITodo[]>(TODO_STORAGE_KEY, initTodoList);
  const [, setChecklists] = useLocalStorage<IChecklist[]>(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [category, setCategory] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ISop | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 表單狀態
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState(SOP_CATEGORIES[0]);
  const [steps, setSteps] = useState<ISopStep[]>([
    { order: 1, title: '', description: '', requiredFiles: [], attention: '', pitfalls: '' },
  ]);

  const filtered = useMemo(() => {
    if (category === 'all') return sops;
    return sops.filter((s) => s.category === category);
  }, [sops, category]);

  const resetForm = () => {
    setFormTitle('');
    setFormCategory(SOP_CATEGORIES[0]);
    setSteps([
      { order: 1, title: '', description: '', requiredFiles: [], attention: '', pitfalls: '' },
    ]);
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (sop: ISop) => {
    setEditing(sop);
    setFormTitle(sop.title);
    setFormCategory(sop.category);
    setSteps(sop.steps.map((s) => ({ ...s, requiredFiles: [...s.requiredFiles] })));
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!formTitle.trim()) {
      toast.error('請輸入流程名稱');
      return;
    }
    const now = new Date().toISOString();
    if (editing) {
      setSops((prev) =>
        prev.map((s) =>
          s.id === editing.id
            ? {
                ...s,
                title: formTitle.trim(),
                category: formCategory,
                steps,
                updatedAt: now,
              }
            : s,
        ),
      );
      toast.success('流程已更新');
    } else {
      const newSop: ISop = {
        id: `sop_${Date.now()}`,
        title: formTitle.trim(),
        category: formCategory,
        steps,
        createdAt: now,
        updatedAt: now,
      };
      setSops((prev) => [newSop, ...prev]);
      toast.success('流程已建立');
    }
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setSops((prev) => prev.filter((s) => s.id !== deleteId));
    setDeleteId(null);
    toast.success('流程已刪除');
  };

  const addStep = () => {
    setSteps((prev) => [
      ...prev,
      {
        order: prev.length + 1,
        title: '',
        description: '',
        requiredFiles: [],
        attention: '',
        pitfalls: '',
      },
    ]);
  };

  const removeStep = (idx: number) => {
    setSteps((prev) =>
      prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, order: i + 1 })),
    );
  };

  const updateStep = (idx: number, field: keyof ISopStep, value: string | string[]) => {
    setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= steps.length) return;
    setSteps((prev) => {
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr.map((s, i) => ({ ...s, order: i + 1 }));
    });
  };

  const generateTodos = (sop: ISop) => {
    const newTodos: ITodo[] = sop.steps.map((step, idx) => ({
      id: `todo_${Date.now()}_${idx}`,
      title: `【${sop.title}】${step.title}`,
      priority: 'mid',
      dueDate: new Date(Date.now() + (idx + 1) * 86400000).toISOString().slice(0, 10),
      relatedSopId: sop.id,
      relatedSopStep: step.title,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }));
    setTodos((prev) => [...newTodos, ...prev]);
    toast.success(`已產生 ${sop.steps.length} 筆待辦任務`);
  };

  const generateChecklist = (sop: ISop) => {
    const checklist = createChecklistFromSop(sop);
    setChecklists((prev) => [checklist, ...prev]);
    toast.success('已產生流程檢查清單');
  };

  return (
    <div className="space-y-6">
      {/* 頂部標題 + 操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">工作流程</h1>
          <p className="text-sm text-muted-foreground mt-1">
            SOP 中心 · 共 {sops.length} 筆流程
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" />
          新增流程
        </Button>
      </div>

      {/* 分類篩選 */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={category === 'all' ? 'default' : 'secondary'}
          size="sm"
          onClick={() => setCategory('all')}
        >
          全部
        </Button>
        {SOP_CATEGORIES.map((c) => (
          <Button
            key={c}
            variant={category === c ? 'default' : 'secondary'}
            size="sm"
            onClick={() => setCategory(c)}
          >
            {c}
          </Button>
        ))}
      </div>

      {/* 流程卡片列表 */}
      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center mb-3">
              <ListTodo className="size-6 text-muted-foreground" />
            </div>
            <div className="text-sm font-medium text-foreground mb-1">暫無流程</div>
            <div className="text-xs text-muted-foreground mb-4">
              點選「新增流程」新增第一筆 SOP
            </div>
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-3.5 mr-1" /> 新增流程
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((sop, i) => (
            <motion.div
              key={sop.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              whileHover={{ y: -2 }}
            >
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle
                      className="text-base font-medium cursor-pointer group-hover:text-primary transition-colors"
                      onClick={() => navigate(`/sop/${sop.id}`)}
                    >
                      {sop.title}
                    </CardTitle>
                    <Badge variant="outline" className="shrink-0 text-[11px]">
                      {sop.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div
                    className="text-sm text-muted-foreground line-clamp-2 cursor-pointer"
                    onClick={() => navigate(`/sop/${sop.id}`)}
                  >
                    共 {sop.steps.length} 個步驟
                  </div>
                  {/* 迷你步驟筆 */}
                  <div className="flex items-center gap-0.5">
                    {sop.steps.slice(0, 6).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex-1 h-1 rounded-full bg-primary/70"
                      />
                    ))}
                    {sop.steps.length > 6 && (
                      <span className="text-[10px] text-muted-foreground ml-1">
                        +{sop.steps.length - 6}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-xs gap-1"
                      onClick={() => generateTodos(sop)}
                    >
                      <ListTodo className="size-3.5" />
                      產生待辦
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1"
                      onClick={() => generateChecklist(sop)}
                    >
                      <ClipboardCheck className="size-3.5" />
                      清單
                    </Button>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={() => openEdit(sop)}
                      >
                        <Edit2 className="size-3.5 text-muted-foreground" />
                      </Button>
                      <AlertDialog open={deleteId === sop.id} onOpenChange={(o) => !o && setDeleteId(null)}>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => setDeleteId(sop.id)}
                          >
                            <Trash2 className="size-3.5 text-muted-foreground" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>確認刪除流程？</AlertDialogTitle>
                            <AlertDialogDescription>
                              「{sop.title}」將被永久刪除，此操作無法復原。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete}>
                              刪除
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={() => navigate(`/sop/${sop.id}`)}
                      >
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* 新增/編輯 Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && setDialogOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? '編輯流程' : '新增流程'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>流程名稱</Label>
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="如：員工到職流程"
                />
              </div>
              <div className="space-y-1.5">
                <Label>分類</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SOP_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">流程步驟</Label>
                <Button variant="secondary" size="sm" onClick={addStep} className="gap-1">
                  <Plus className="size-3.5" /> 新增步驟
                </Button>
              </div>
              <div className="space-y-3">
                {steps.map((step, idx) => (
                  <Card key={idx}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="size-6 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center justify-center">
                            {step.order}
                          </span>
                          <Input
                            value={step.title}
                            onChange={(e) => updateStep(idx, 'title', e.target.value)}
                            placeholder="步驟標題"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => moveStep(idx, -1)}
                            disabled={idx === 0}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => moveStep(idx, 1)}
                            disabled={idx === steps.length - 1}
                          >
                            ↓
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-destructive"
                            onClick={() => removeStep(idx)}
                            disabled={steps.length <= 1}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">操作說明</Label>
                          <Textarea
                            value={step.description}
                            onChange={(e) =>
                              updateStep(idx, 'description', e.target.value)
                            }
                            placeholder="描述該步驟的具體操作..."
                            className="min-h-[60px] text-sm mt-1"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs text-muted-foreground">
                              所需檔案（逗號分隔）
                            </Label>
                            <Input
                              value={step.requiredFiles.join(', ')}
                              onChange={(e) =>
                                updateStep(
                                  idx,
                                  'requiredFiles',
                                  e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                )
                              }
                              placeholder="檔案1, 檔案2"
                              className="h-8 text-sm mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">
                              注意事項
                            </Label>
                            <Input
                              value={step.attention}
                              onChange={(e) =>
                                updateStep(idx, 'attention', e.target.value)
                              }
                              placeholder="關鍵注意點"
                              className="h-8 text-sm mt-1"
                            />
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">
                            常見踩雷提醒
                          </Label>
                          <Input
                            value={step.pitfalls}
                            onChange={(e) => updateStep(idx, 'pitfalls', e.target.value)}
                            placeholder="容易出錯的地方..."
                            className="h-8 text-sm mt-1"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>{editing ? '儲存修改' : '建立流程'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
