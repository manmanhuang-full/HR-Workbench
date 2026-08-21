import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  ListTodo,
  ClipboardCheck,
  FileText,
  AlertTriangle,
  Lightbulb,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2 } from 'lucide-react';
import { SOP_CATEGORIES } from '@/data/sop-init';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SOP_STORAGE_KEY, initSopList } from '@/data/sop-init';
import type { ISop, ISopStep } from '@/data/sop';
import { TODO_STORAGE_KEY, initTodoList } from '@/data/todo';
import type { ITodo, TodoPriority } from '@/data/todo';
import { CHECKLIST_STORAGE_KEY, createChecklistFromSop, initChecklistList } from '@/data/checklist';
import type { IChecklist } from '@/data/checklist';

export default function SopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sops, setSopsData] = useLocalStorage<ISop[]>(SOP_STORAGE_KEY, initSopList);
  const [todos, setTodos] = useLocalStorage<ITodo[]>(TODO_STORAGE_KEY, initTodoList);
  const [, setChecklists] = useLocalStorage<IChecklist[]>(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [expandedStep, setExpandedStep] = useState<number | null>(0);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editSteps, setEditSteps] = useState<ISopStep[]>([]);
  const [quickTodoOpen, setQuickTodoOpen] = useState(false);
  const [quickStep, setQuickStep] = useState<ISopStep | null>(null);
  const [todoPriority, setTodoPriority] = useState<TodoPriority>('mid');
  const [todoDueDate, setTodoDueDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [todoEmployee, setTodoEmployee] = useState('');

  const sop = sops.find((s) => s.id === id);

  if (!sop) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-lg font-medium text-foreground mb-2">流程不存在</div>
        <Button variant="secondary" onClick={() => navigate('/sop')}>
          <ArrowLeft className="size-4 mr-2" /> 返回流程列表
        </Button>
      </div>
    );
  }

  const openQuickTodo = (step: ISopStep) => {
    setQuickStep(step);
    setTodoDueDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    setTodoPriority('mid');
    setTodoEmployee('');
    setQuickTodoOpen(true);
  };

  const handleAddStepTodo = () => {
    if (!quickStep) return;
    const newTodo: ITodo = {
      id: `todo_${Date.now()}`,
      title: `【${sop.title}】${quickStep.title}`,
      priority: todoPriority,
      dueDate: todoDueDate,
      employeeName: todoEmployee || undefined,
      relatedSopId: sop.id,
      relatedSopStep: quickStep.title,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setTodos((prev) => [newTodo, ...prev]);
    toast.success('已加入待辦');
    setQuickTodoOpen(false);
  };

  const openEdit = () => {
    setEditTitle(sop.title);
    setEditCategory(sop.category);
    setEditSteps(sop.steps.map((s) => ({ ...s, requiredFiles: [...s.requiredFiles] })));
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editTitle.trim()) {
      toast.error('請輸入流程名稱');
      return;
    }
    const now = new Date().toISOString();
    // 透過 setSops 更新——這裡從 localStorage 直接寫回以保持單向數據流
    const updated: ISop = {
      ...sop,
      title: editTitle.trim(),
      category: editCategory,
      steps: editSteps,
      updatedAt: now,
    };
    // 借用 setSops 的 setter 能力，需要先定義 setter
    // 由於 sops 用的是只讀解構，這裡透過 import 注入方式修復
    setSopsData((prev) => prev.map((s) => (s.id === sop.id ? updated : s)));
    toast.success('流程已更新');
    setEditOpen(false);
  };

  const addEditStep = () => {
    setEditSteps((prev) => [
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

  const removeEditStep = (idx: number) => {
    setEditSteps((prev) =>
      prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, order: i + 1 })),
    );
  };

  const updateEditStep = (idx: number, field: keyof ISopStep, value: string | string[]) => {
    setEditSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  };

  const moveEditStep = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= editSteps.length) return;
    setEditSteps((prev) => {
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr.map((s, i) => ({ ...s, order: i + 1 }));
    });
  };

  const generateAllTodos = () => {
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

  const generateChecklist = () => {
    setChecklists((prev) => [createChecklistFromSop(sop), ...prev]);
    toast.success('已產生流程檢查清單');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* 頂部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/sop')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-foreground">{sop.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">{sop.category}</Badge>
              <span className="text-xs text-muted-foreground">
                更新於 {new Date(sop.updatedAt).toLocaleDateString('zh-TW')}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={generateAllTodos} className="gap-1.5">
            <ListTodo className="size-4" />
            產生全部待辦
          </Button>
          <Button variant="secondary" onClick={generateChecklist} className="gap-1.5">
            <ClipboardCheck className="size-4" />
            產生檢查清單
          </Button>
          <Button variant="secondary" className="gap-1.5" onClick={openEdit}>
            <Edit2 className="size-4" />
            編輯
          </Button>
        </div>
      </div>

      {/* 時間軸 */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium">
            流程步驟 <span className="text-muted-foreground font-normal ml-1">（{sop.steps.length} 步）</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* 垂直連接線 */}
            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
            <div className="space-y-2">
              {sop.steps.map((step, idx) => (
                <motion.div key={step.order} layout="position">
                  <button
                    onClick={() =>
                      setExpandedStep(expandedStep === idx ? null : idx)
                    }
                    className="w-full text-left"
                  >
                    <div className="flex items-start gap-4 relative">
                      {/* 節點圆 */}
                      <div className="relative z-10 shrink-0">
                        <div
                          className={`size-[30px] rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                            expandedStep === idx
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-card border-2 border-primary/30 text-primary/80'
                          }`}
                        >
                          {step.order}
                        </div>
                      </div>
                      <div className="flex-1 pt-1 pb-2">
                        <div className="font-medium text-foreground text-sm">
                          {step.title}
                        </div>
                        <AnimatePresence>
                          {expandedStep === idx && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-3 space-y-3">
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                  {step.description}
                                </p>

                                {step.requiredFiles.length > 0 && (
                                  <div className="flex items-start gap-2">
                                    <FileText className="size-4 text-primary/70 shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <div className="text-xs font-medium text-foreground/80 mb-1">
                                        所需檔案
                                      </div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {step.requiredFiles.map((f, i) => (
                                          <Badge
                                            key={i}
                                            variant="secondary"
                                            className="text-[11px] font-normal"
                                          >
                                            {f}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {step.attention && (
                                  <div className="flex items-start gap-2">
                                    <Lightbulb className="size-4 text-warning/80 shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <div className="text-xs font-medium text-foreground/80 mb-0.5">
                                        注意事項
                                      </div>
                                      <p className="text-xs text-muted-foreground">
                                        {step.attention}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {step.pitfalls && (
                                  <div className="flex items-start gap-2">
                                    <AlertTriangle className="size-4 text-destructive/80 shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <div className="text-xs font-medium text-foreground/80 mb-0.5">
                                        常見踩雷
                                      </div>
                                      <p className="text-xs text-muted-foreground">
                                        {step.pitfalls}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                <div className="pt-2">
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    className="gap-1 text-xs"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openQuickTodo(step);
                                    }}
                                  >
                                    <Plus className="size-3.5" />
                                    加入待辦
                                  </Button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 編輯流程 Dialog */}
      <Dialog open={editOpen} onOpenChange={(o) => !o && setEditOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>編輯流程</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>流程名稱</Label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>分類</Label>
                <Select value={editCategory} onValueChange={setEditCategory}>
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
                <Button variant="secondary" size="sm" onClick={addEditStep} className="gap-1">
                  <Plus className="size-3.5" /> 新增步驟
                </Button>
              </div>
              <div className="space-y-3">
                {editSteps.map((step, idx) => (
                  <Card key={idx}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="size-6 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center justify-center">
                            {step.order}
                          </span>
                          <Input
                            value={step.title}
                            onChange={(e) => updateEditStep(idx, 'title', e.target.value)}
                            placeholder="步驟標題"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => moveEditStep(idx, -1)}
                            disabled={idx === 0}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => moveEditStep(idx, 1)}
                            disabled={idx === editSteps.length - 1}
                          >
                            ↓
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-destructive"
                            onClick={() => removeEditStep(idx)}
                            disabled={editSteps.length <= 1}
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
                              updateEditStep(idx, 'description', e.target.value)
                            }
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
                                updateEditStep(
                                  idx,
                                  'requiredFiles',
                                  e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                )
                              }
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
                                updateEditStep(idx, 'attention', e.target.value)
                              }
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
                            onChange={(e) => updateEditStep(idx, 'pitfalls', e.target.value)}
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
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveEdit}>儲存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 單步新增待辦 Dialog */}
      <Dialog open={quickTodoOpen} onOpenChange={setQuickTodoOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>加入待辦任務</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="p-3 bg-muted/40 rounded-lg text-sm">
              {quickStep?.title}
            </div>
            <div className="space-y-2">
              <Label>優先順序</Label>
              <Select value={todoPriority} onValueChange={(v) => setTodoPriority(v as TodoPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">高</SelectItem>
                  <SelectItem value="mid">中</SelectItem>
                  <SelectItem value="low">低</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>截止日期</Label>
              <Input
                type="date"
                value={todoDueDate}
                onChange={(e) => setTodoDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>關聯員工（選填）</Label>
              <Input
                value={todoEmployee}
                onChange={(e) => setTodoEmployee(e.target.value)}
                placeholder="員工姓名"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setQuickTodoOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddStepTodo}>新增</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
