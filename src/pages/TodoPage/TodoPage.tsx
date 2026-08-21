import { useState, useMemo } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  ListTodo,
  User,
  CalendarDays,
  AlertCircle,
  Play,
  Repeat,
  ChevronDown,
} from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  TODO_STORAGE_KEY,
  initTodoList,
  TODO_PRIORITIES,
  TODO_STATUS,
  TODO_REPEAT_OPTIONS,
} from '@/data/todo';
import type { ITodo, ITodoRecurrence, TodoPriority, TodoRepeatType, TodoStatus } from '@/data/todo';

type ViewMode = 'list' | 'calendar' | 'employee';

function isOverdue(dueDate: string, status: TodoStatus): boolean {
  if (!dueDate) return false;
  if (status === 'done') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dueDate) < today;
}

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function addMonthsKeepingDay(date: Date, months: number, dayOfMonth?: number) {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const desiredDay = dayOfMonth || date.getDate();
  first.setDate(Math.min(desiredDay, daysInMonth(first.getFullYear(), first.getMonth())));
  return first;
}

function getNextDueDate(dueDate: string, recurrence?: ITodoRecurrence) {
  if (!dueDate) return null;
  if (!recurrence || recurrence.type === 'none') return null;
  const base = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return null;
  switch (recurrence.type) {
    case 'daily':
      return toDateKey(addDays(base, 1));
    case 'everyNDays':
      return toDateKey(addDays(base, Math.max(1, recurrence.interval || 1)));
    case 'weekly':
      return toDateKey(addDays(base, 7));
    case 'everyNWeeks':
      return toDateKey(addDays(base, Math.max(1, recurrence.interval || 1) * 7));
    case 'monthly':
      return toDateKey(addMonthsKeepingDay(base, 1, recurrence.dayOfMonth));
    case 'yearly': {
      const next = new Date(base);
      next.setFullYear(base.getFullYear() + 1);
      return toDateKey(next);
    }
    default:
      return null;
  }
}

function recurrenceLabel(recurrence?: ITodoRecurrence) {
  if (!recurrence || recurrence.type === 'none') return '';
  if (recurrence.type === 'daily') return '每天';
  if (recurrence.type === 'weekly') return '每週';
  if (recurrence.type === 'monthly') return `每月 ${recurrence.dayOfMonth || '同日'} 號`;
  if (recurrence.type === 'yearly') return '每年';
  if (recurrence.type === 'everyNDays') return `每 ${recurrence.interval || 1} 天`;
  if (recurrence.type === 'everyNWeeks') return `每 ${recurrence.interval || 1} 週`;
  return '';
}

function formatDateHeading(dateKey: string) {
  if (!dateKey) return '待排程';
  const date = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = addDays(today, 1);
  const yesterday = addDays(today, -1);
  const localKey = toDateKey(date);
  if (localKey === toDateKey(today)) return `${date.getMonth() + 1}月${date.getDate()}日 · 今天`;
  if (localKey === toDateKey(tomorrow)) return `${date.getMonth() + 1}月${date.getDate()}日 · 明天`;
  if (localKey === toDateKey(yesterday)) return `${date.getMonth() + 1}月${date.getDate()}日 · 昨天`;
  const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return `${date.getMonth() + 1}月${date.getDate()}日 · ${weekdays[date.getDay()]}`;
}

export default function TodoPage() {
  const [todos, setTodos] = useLocalStorage<ITodo[]>(TODO_STORAGE_KEY, initTodoList);
  const [view, setView] = useState<ViewMode>('list');
  const [statusFilter, setStatusFilter] = useState<TodoStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TodoPriority | 'all'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ITodo | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [completedOpen, setCompletedOpen] = useState(false);

  // 表單
  const [formTitle, setFormTitle] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formPriority, setFormPriority] = useState<TodoPriority>('low');
  const [formDueDate, setFormDueDate] = useState('');
  const [formEmployee, setFormEmployee] = useState('');
  const [formStatus, setFormStatus] = useState<TodoStatus>('pending');
  const [formRepeatType, setFormRepeatType] = useState<TodoRepeatType>('none');
  const [formRepeatInterval, setFormRepeatInterval] = useState(2);
  const [formRepeatDayOfMonth, setFormRepeatDayOfMonth] = useState(
    new Date().getDate(),
  );

  // 自動標记逾期
  const effectiveTodos = useMemo(() => {
    return todos.map((t) => ({
      ...t,
      status:
        t.status !== 'done' && isOverdue(t.dueDate, t.status)
          ? ('overdue' as TodoStatus)
          : t.status,
    }));
  }, [todos]);

  const filtered = useMemo(() => {
    let list = effectiveTodos;
    if (statusFilter !== 'all') list = list.filter((t) => t.status === statusFilter);
    if (priorityFilter !== 'all') list = list.filter((t) => t.priority === priorityFilter);
    // 排序：逾期 > 待處理 > 進行中 > 已完成，同狀態按優先順序、日期
    const statusOrder: Record<TodoStatus, number> = {
      overdue: 0,
      pending: 1,
      inProgress: 2,
      done: 3,
    };
    const priOrder: Record<TodoPriority, number> = { high: 0, mid: 1, low: 2 };
    return [...list].sort((a, b) => {
      if (statusOrder[a.status] !== statusOrder[b.status])
        return statusOrder[a.status] - statusOrder[b.status];
      if (priOrder[a.priority] !== priOrder[b.priority])
        return priOrder[a.priority] - priOrder[b.priority];
      return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
    });
  }, [effectiveTodos, statusFilter, priorityFilter]);

  const activeFiltered = useMemo(() => filtered.filter((todo) => todo.status !== 'done'), [filtered]);
  const completedFiltered = useMemo(() => filtered.filter((todo) => todo.status === 'done'), [filtered]);

  const listSections = useMemo(() => {
    const today = toDateKey(new Date());
    const overdue = activeFiltered.filter((todo) => todo.status === 'overdue');
    const undated = activeFiltered.filter((todo) => !todo.dueDate);
    const dated = activeFiltered.filter((todo) => todo.dueDate && todo.status !== 'overdue');
    const dateGroups = new Map<string, ITodo[]>();
    dated.forEach((todo) => {
      const group = dateGroups.get(todo.dueDate) || [];
      group.push(todo);
      dateGroups.set(todo.dueDate, group);
    });

    return [
      { key: 'overdue', title: '過期', subtitle: '需要重新安排', tone: 'danger' as const, items: overdue },
      ...Array.from(dateGroups.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, items]) => ({
          key: date,
          title: formatDateHeading(date),
          subtitle: date === today ? '今天要處理' : '',
          tone: date === today ? ('today' as const) : ('normal' as const),
          items,
        })),
      { key: 'undated', title: '待排程', subtitle: '尚未安排日期', tone: 'muted' as const, items: undated },
    ].filter((section) => section.items.length > 0);
  }, [activeFiltered]);

  const completedSections = useMemo(() => {
    const undated = completedFiltered.filter((todo) => !todo.dueDate);
    const dated = completedFiltered.filter((todo) => todo.dueDate);
    const dateGroups = new Map<string, ITodo[]>();
    dated.forEach((todo) => {
      const group = dateGroups.get(todo.dueDate) || [];
      group.push(todo);
      dateGroups.set(todo.dueDate, group);
    });

    return [
      ...Array.from(dateGroups.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, items]) => ({
          key: date,
          title: formatDateHeading(date),
          items,
        })),
      { key: 'undated', title: '無截止日', items: undated },
    ].filter((section) => section.items.length > 0);
  }, [completedFiltered]);

  const stats = useMemo(() => {
    const total = effectiveTodos.length;
    const done = effectiveTodos.filter((t) => t.status === 'done').length;
    const overdue = effectiveTodos.filter((t) => t.status === 'overdue').length;
    const pending = effectiveTodos.filter((t) => t.status === 'pending').length;
    return { total, done, overdue, pending };
  }, [effectiveTodos]);

  const resetForm = () => {
    setFormTitle('');
    setFormNote('');
    setFormPriority('low');
    setFormDueDate('');
    setFormEmployee('');
    setFormStatus('pending');
    setFormRepeatType('none');
    setFormRepeatInterval(2);
    setFormRepeatDayOfMonth(new Date().getDate());
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (t: ITodo) => {
    setEditing(t);
    setFormTitle(t.title);
    setFormNote(t.note || '');
    setFormPriority(t.priority);
    setFormDueDate(t.dueDate);
    setFormEmployee(t.employeeName || '');
    setFormStatus(t.status === 'overdue' ? 'pending' : t.status);
    setFormRepeatType(t.recurrence?.type || 'none');
    setFormRepeatInterval(t.recurrence?.interval || 2);
    setFormRepeatDayOfMonth(
      t.recurrence?.dayOfMonth || Number(t.dueDate?.slice(8, 10)) || new Date().getDate(),
    );
    setDialogOpen(true);
  };

  const buildRecurrence = (): ITodoRecurrence | undefined => {
    if (formRepeatType === 'none') return undefined;
    if (formRepeatType === 'everyNDays' || formRepeatType === 'everyNWeeks') {
      return {
        type: formRepeatType,
        interval: Math.max(1, Number(formRepeatInterval) || 1),
      };
    }
    if (formRepeatType === 'monthly') {
      return {
        type: formRepeatType,
        dayOfMonth: Math.min(31, Math.max(1, Number(formRepeatDayOfMonth) || 1)),
      };
    }
    return { type: formRepeatType };
  };

  const handleSave = () => {
    if (!formTitle.trim()) {
      toast.error('請輸入任務標題');
      return;
    }
    if (editing) {
      setTodos((prev) =>
        prev.map((t) =>
          t.id === editing.id
            ? {
                ...t,
                title: formTitle.trim(),
                note: formNote.trim() || undefined,
                priority: formPriority,
                dueDate: formDueDate,
                employeeName: formEmployee || undefined,
                status: formStatus,
                recurrence: buildRecurrence(),
              }
            : t,
        ),
      );
      toast.success('已更新');
    } else {
      const newTodo: ITodo = {
        id: `todo_${Date.now()}`,
        title: formTitle.trim(),
        note: formNote.trim() || undefined,
        priority: formPriority,
        dueDate: formDueDate,
        employeeName: formEmployee || undefined,
        status: formStatus,
        recurrence: buildRecurrence(),
        createdAt: new Date().toISOString(),
      };
      setTodos((prev) => [newTodo, ...prev]);
      toast.success('任務已建立');
    }
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setTodos((prev) => prev.filter((t) => t.id !== deleteId));
    setDeleteId(null);
    toast.success('已刪除');
  };

  const scheduleTodo = (id: string, dueDate: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              dueDate,
              status: todo.status === 'overdue' ? 'pending' : todo.status,
            }
          : todo,
      ),
    );
    toast.success('已安排日期');
  };

  const toggleStatus = (id: string) => {
    setTodos((prev) =>
      prev.flatMap((t) => {
        if (t.id !== id) return t;
        if (t.status === 'done') return { ...t, status: 'pending' };
        if (t.status === 'pending' || t.status === 'overdue')
          return { ...t, status: 'inProgress' };
        if (t.status === 'inProgress') {
          const doneTodo = { ...t, status: 'done' as TodoStatus };
          const nextDueDate = getNextDueDate(t.dueDate, t.recurrence);
          if (!nextDueDate) return doneTodo;
          const parentId = t.recurrenceParentId || t.id;
          const existsNext = prev.some(
            (todo) =>
              (todo.recurrenceParentId === parentId || todo.id === parentId) &&
              todo.dueDate === nextDueDate &&
              todo.status !== 'done',
          );
          if (existsNext) return doneTodo;
          const nextTodo: ITodo = {
            ...t,
            id: `todo_${Date.now()}_repeat`,
            dueDate: nextDueDate,
            status: 'pending',
            recurrenceParentId: parentId,
            createdAt: new Date().toISOString(),
          };
          return [doneTodo, nextTodo];
        }
        return t;
      }),
    );
  };

  // 按員工分組
  const byEmployee = useMemo(() => {
    const map = new Map<string, ITodo[]>();
    const unassigned: ITodo[] = [];
    filtered.forEach((t) => {
      if (t.employeeName) {
        const arr = map.get(t.employeeName) || [];
        arr.push(t);
        map.set(t.employeeName, arr);
      } else {
        unassigned.push(t);
      }
    });
    return { map, unassigned };
  }, [filtered]);

  // 日曆視圖
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(calendarMonth);
    const startWeekday = firstDay.getDay(); // 0=日
    const daysInMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0,
    ).getDate();
    const cells: { date: Date | null; key: string }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ date: null, key: `blank-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), d);
      cells.push({ date, key: date.toISOString().slice(0, 10) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ date: null, key: `end-${cells.length}` });
    }
    return cells;
  }, [calendarMonth]);

  const todosByDate = useMemo(() => {
    const map = new Map<string, ITodo[]>();
    filtered.forEach((t) => {
      if (!t.dueDate) return;
      const arr = map.get(t.dueDate) || [];
      arr.push(t);
      map.set(t.dueDate, arr);
    });
    return map;
  }, [filtered]);

  const priorityInfo = (p: TodoPriority) =>
    TODO_PRIORITIES.find((x) => x.value === p)!;
  const statusInfo = (s: TodoStatus) => TODO_STATUS.find((x) => x.value === s)!;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">待辦事項</h1>
          <p className="text-sm text-muted-foreground mt-1">
            共 {stats.total} 項 · 待處理 {stats.pending} · 逾期 {stats.overdue} · 已完成{' '}
            {stats.done}
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" />
          新增任務
        </Button>
      </div>

      {/* 快速統計卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-1">待處理</div>
            <div className="text-2xl font-semibold text-foreground tabular-nums">
              {stats.pending}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-1">進行中</div>
            <div className="text-2xl font-semibold text-primary tabular-nums">
              {effectiveTodos.filter((t) => t.status === 'inProgress').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-1">已逾期</div>
            <div className="text-2xl font-semibold text-destructive tabular-nums">
              {stats.overdue}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-1">已完成</div>
            <div className="text-2xl font-semibold text-success tabular-nums">
              {stats.done}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 視圖切換 + 篩選 */}
      <Card>
        <CardContent className="p-3 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <Tabs
            value={view}
            onValueChange={(v) => setView(v as ViewMode)}
            className="w-full md:w-auto"
          >
            <TabsList>
              <TabsTrigger value="list" className="gap-1.5">
                <ListTodo className="size-3.5" /> 列表
              </TabsTrigger>
              <TabsTrigger value="calendar" className="gap-1.5">
                <CalendarDays className="size-3.5" /> 日曆
              </TabsTrigger>
              <TabsTrigger value="employee" className="gap-1.5">
                <User className="size-3.5" /> 按員工
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex-1" />
          <div className="flex gap-2 flex-wrap">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as TodoStatus | 'all')}
            >
              <SelectTrigger className="w-[110px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部狀態</SelectItem>
                {TODO_STATUS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={priorityFilter}
              onValueChange={(v) => setPriorityFilter(v as TodoPriority | 'all')}
            >
              <SelectTrigger className="w-[110px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部優先順序</SelectItem>
                {TODO_PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 列表視圖 */}
      {view === 'list' && (
        <>
          {filtered.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-16 flex flex-col items-center justify-center text-center">
                <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center mb-3">
                  <ListTodo className="size-6 text-muted-foreground" />
                </div>
                <div className="text-sm font-medium text-foreground mb-1">暫無待辦</div>
                <div className="text-xs text-muted-foreground mb-4">
                  點選「新增任務」或從流程產生
                </div>
                <Button size="sm" onClick={openCreate}>
                  <Plus className="size-3.5 mr-1" /> 新增任務
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {listSections.map((section) => (
                <section key={section.key} className="space-y-2">
                  <div className="flex items-center gap-3 px-1">
                    <div
                      className={`text-sm font-semibold ${
                        section.tone === 'danger'
                          ? 'text-destructive'
                          : section.tone === 'today'
                            ? 'text-primary'
                            : 'text-foreground'
                      }`}
                    >
                      {section.title}
                    </div>
                    {section.subtitle && (
                      <div className="text-xs text-muted-foreground">
                        {section.subtitle}
                      </div>
                    )}
                    <Badge variant="outline" className="ml-auto text-[10px]">
                      {section.items.length}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {section.items.map((t, i) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: i * 0.02 }}
                >
                  <Card
                    className={`overflow-hidden ${
                      t.status === 'overdue'
                        ? 'border-l-4 border-l-destructive'
                        : t.status === 'done'
                          ? 'opacity-70'
                          : ''
                    }`}
                  >
                    <CardContent className="p-3 flex items-center gap-3">
                      <button
                        onClick={() => toggleStatus(t.id)}
                        className={`shrink-0 size-5 rounded-md border-2 flex items-center justify-center transition-all ${
                          t.status === 'done'
                            ? 'bg-primary border-primary text-primary-foreground'
                            : 'border-border hover:border-primary/60'
                        }`}
                      >
                        {t.status === 'done' && <Check className="size-3" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div
                          className={`text-sm font-medium truncate ${
                            t.status === 'done'
                              ? 'line-through text-muted-foreground'
                              : 'text-foreground'
                          }`}
                        >
                          {t.title}
                        </div>
                        {t.note && (
                          <div className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                            {t.note}
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-[10px] h-4 px-1.5 ${priorityInfo(t.priority).color}`}
                          >
                            {priorityInfo(t.priority).label}優先順序
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="text-[10px] h-4 px-1.5"
                          >
                            {statusInfo(t.status).label}
                          </Badge>
                          {t.employeeName && (
                            <span className="text-[11px] text-muted-foreground inline-flex items-center gap-0.5">
                              <User className="size-3" />
                              {t.employeeName}
                            </span>
                          )}
                          {t.recurrence && t.recurrence.type !== 'none' && (
                            <span className="text-[11px] text-muted-foreground inline-flex items-center gap-0.5">
                              <Repeat className="size-3" />
                              {recurrenceLabel(t.recurrence)}
                            </span>
                          )}
                          <span
                            className={`text-[11px] inline-flex items-center gap-0.5 ${
                              t.status === 'overdue'
                                ? 'text-destructive font-medium'
                                : 'text-muted-foreground'
                            }`}
                          >
                            <AlertCircle
                              className={`size-3 ${t.status === 'overdue' ? 'animate-pulse' : ''}`}
                            />
                            {t.dueDate ? `截止 ${t.dueDate}` : '無截止日'}
                          </span>
                          {t.relatedSopStep && (
                            <span className="text-[10px] text-muted-foreground/70">
                              關聯：{t.relatedSopStep}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {(!t.dueDate || t.status === 'overdue') && t.status !== 'done' && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="h-7 px-2 text-xs"
                              onClick={() => scheduleTodo(t.id, toDateKey(new Date()))}
                            >
                              今天
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs"
                              onClick={() => scheduleTodo(t.id, toDateKey(addDays(new Date(), 1)))}
                            >
                              明天
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => toggleStatus(t.id)}
                          title={t.status === 'done' ? '回退' : '推进狀態'}
                        >
                          <Play className="size-3.5 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => openEdit(t)}
                        >
                          <Edit2 className="size-3.5 text-muted-foreground" />
                        </Button>
                        <AlertDialog
                          open={deleteId === t.id}
                          onOpenChange={(o) => !o && setDeleteId(null)}
                        >
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              onClick={() => setDeleteId(t.id)}
                            >
                              <Trash2 className="size-3.5 text-muted-foreground" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>確認刪除？</AlertDialogTitle>
                              <AlertDialogDescription>
                                此操作無法復原。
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
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
                    ))}
                  </div>
                </section>
              ))}
              {completedFiltered.length > 0 && (
                <Collapsible open={completedOpen} onOpenChange={setCompletedOpen}>
                  <Card className="border-border/80 bg-accent/30">
                    <CardHeader className="pb-3">
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="ghost"
                          className="h-auto w-full justify-between px-0 py-0 hover:bg-transparent"
                        >
                          <span className="flex items-center gap-2 text-base font-medium">
                            已完成事項
                            <Badge variant="secondary">{completedFiltered.length}</Badge>
                          </span>
                          <ChevronDown
                            className={`size-4 text-muted-foreground transition-transform ${completedOpen ? 'rotate-180' : ''}`}
                          />
                        </Button>
                      </CollapsibleTrigger>
                    </CardHeader>
                    <CollapsibleContent>
                      <CardContent className="space-y-4 pt-0">
                        {completedSections.map((section) => (
                          <section key={section.key} className="space-y-2">
                            <div className="flex items-center gap-3 px-1">
                              <div className="text-sm font-semibold text-muted-foreground">
                                {section.title}
                              </div>
                              <Badge variant="outline" className="ml-auto text-[10px]">
                                {section.items.length}
                              </Badge>
                            </div>
                            <div className="space-y-2">
                              {section.items.map((t) => (
                                <Card key={t.id} className="overflow-hidden opacity-70">
                                  <CardContent className="p-3 flex items-center gap-3">
                                    <button
                                      onClick={() => toggleStatus(t.id)}
                                      className="shrink-0 size-5 rounded-md border-2 flex items-center justify-center bg-primary border-primary text-primary-foreground transition-all"
                                      title="回退為待處理"
                                    >
                                      <Check className="size-3" />
                                    </button>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-sm font-medium truncate line-through text-muted-foreground">
                                        {t.title}
                                      </div>
                                      {t.note && (
                                        <div className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                                          {t.note}
                                        </div>
                                      )}
                                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                                        <Badge
                                          variant="outline"
                                          className={`text-[10px] h-4 px-1.5 ${priorityInfo(t.priority).color}`}
                                        >
                                          {priorityInfo(t.priority).label}優先順序
                                        </Badge>
                                        {t.employeeName && (
                                          <span className="text-[11px] text-muted-foreground inline-flex items-center gap-0.5">
                                            <User className="size-3" />
                                            {t.employeeName}
                                          </span>
                                        )}
                                        {t.recurrence && t.recurrence.type !== 'none' && (
                                          <span className="text-[11px] text-muted-foreground inline-flex items-center gap-0.5">
                                            <Repeat className="size-3" />
                                            {recurrenceLabel(t.recurrence)}
                                          </span>
                                        )}
                                        <span className="text-[11px] text-muted-foreground inline-flex items-center gap-0.5">
                                          <AlertCircle className="size-3" />
                                          {t.dueDate ? `截止 ${t.dueDate}` : '無截止日'}
                                        </span>
                                        {t.relatedSopStep && (
                                          <span className="text-[10px] text-muted-foreground/70">
                                            關聯：{t.relatedSopStep}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-7"
                                        onClick={() => openEdit(t)}
                                      >
                                        <Edit2 className="size-3.5 text-muted-foreground" />
                                      </Button>
                                      <AlertDialog
                                        open={deleteId === t.id}
                                        onOpenChange={(o) => !o && setDeleteId(null)}
                                      >
                                        <AlertDialogTrigger asChild>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-7"
                                            onClick={() => setDeleteId(t.id)}
                                          >
                                            <Trash2 className="size-3.5 text-muted-foreground" />
                                          </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                          <AlertDialogHeader>
                                            <AlertDialogTitle>確認刪除？</AlertDialogTitle>
                                            <AlertDialogDescription>
                                              此操作無法復原。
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
                                    </div>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </section>
                        ))}
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              )}
            </div>
          )}
        </>
      )}

      {/* 日曆視圖 */}
      {view === 'calendar' && (
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CalendarDays className="size-4" />
              {calendarMonth.getFullYear()}年 {calendarMonth.getMonth() + 1}月
            </CardTitle>
            <div className="flex gap-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1),
                  )
                }
              >
                上月
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const d = new Date();
                  d.setDate(1);
                  setCalendarMonth(d);
                }}
              >
                今天
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1),
                  )
                }
              >
                下月
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-2">
            <div className="grid grid-cols-7 gap-px bg-border/40 rounded-lg overflow-hidden">
              {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
                <div
                  key={w}
                  className="bg-muted/40 p-2 text-center text-xs font-medium text-muted-foreground"
                >
                  {w}
                </div>
              ))}
              {calendarDays.map((cell) => {
                if (!cell.date)
                  return (
                    <div
                      key={cell.key}
                      className="bg-card min-h-[80px] p-1.5"
                    />
                  );
                const dateStr = cell.date.toISOString().slice(0, 10);
                const dayTodos = todosByDate.get(dateStr) || [];
                const isToday =
                  dateStr === new Date().toISOString().slice(0, 10);
                return (
                  <div
                    key={cell.key}
                    className={`bg-card min-h-[80px] p-1.5 text-xs ${
                      isToday ? 'ring-1 ring-inset ring-primary/50' : ''
                    }`}
                  >
                    <div
                      className={`mb-1 ${
                        isToday
                          ? 'inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-medium'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {cell.date.getDate()}
                    </div>
                    <div className="space-y-0.5">
                      {dayTodos.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className={`text-[10px] px-1 py-0.5 rounded truncate ${
                            t.status === 'overdue'
                              ? 'bg-destructive/10 text-destructive'
                              : t.status === 'done'
                                ? 'bg-muted/50 text-muted-foreground line-through'
                                : t.priority === 'high'
                                  ? 'bg-destructive/10 text-destructive/80'
                                  : 'bg-primary/10 text-primary/80'
                          }`}
                        >
                          {t.title}
                        </div>
                      ))}
                      {dayTodos.length > 2 && (
                        <div className="text-[10px] text-muted-foreground">
                          +{dayTodos.length - 2} 更多
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 按員工視圖 */}
      {view === 'employee' && (
        <div className="space-y-4">
          {Array.from(byEmployee.map.entries()).map(([name, list]) => (
            <Card key={name}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  {name}
                  <Badge variant="outline" className="ml-auto text-[10px]">
                    {list.length} 項
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-1.5">
                {list.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-b-0"
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        t.status === 'overdue'
                          ? 'bg-destructive'
                          : t.status === 'done'
                            ? 'bg-muted-foreground/40'
                            : t.priority === 'high'
                              ? 'bg-destructive'
                              : t.priority === 'mid'
                                ? 'bg-warning'
                                : 'bg-muted-foreground/40'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm truncate ${
                          t.status === 'done'
                            ? 'line-through text-muted-foreground'
                            : 'text-foreground'
                        }`}
                      >
                        {t.title}
                      </div>
                      {t.note && (
                        <div className="mt-0.5 truncate text-xs text-muted-foreground">
                          {t.note}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {t.dueDate || '無截止日'}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
          {byEmployee.unassigned.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  未分配員工
                  <Badge variant="outline" className="ml-auto text-[10px]">
                    {byEmployee.unassigned.length} 項
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-1.5">
                {byEmployee.unassigned.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-b-0"
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        t.status === 'overdue'
                          ? 'bg-destructive'
                          : t.status === 'done'
                            ? 'bg-muted-foreground/40'
                            : t.priority === 'high'
                              ? 'bg-destructive'
                              : t.priority === 'mid'
                                ? 'bg-warning'
                                : 'bg-muted-foreground/40'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm truncate ${
                          t.status === 'done'
                            ? 'line-through text-muted-foreground'
                            : 'text-foreground'
                        }`}
                      >
                        {t.title}
                      </div>
                      {t.note && (
                        <div className="mt-0.5 truncate text-xs text-muted-foreground">
                          {t.note}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {t.dueDate || '無截止日'}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          {byEmployee.map.size === 0 && byEmployee.unassigned.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-16 flex flex-col items-center justify-center text-center">
                <ListTodo className="size-6 text-muted-foreground mb-3" />
                <div className="text-sm text-muted-foreground">暫無任務</div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* 新增/編輯 Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && setDialogOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? '編輯任務' : '新增任務'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>任務標題</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="輸入任務內容"
              />
            </div>
            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea
                rows={3}
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="補充處理細節、注意事項或下一步"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>優先順序</Label>
                <Select
                  value={formPriority}
                  onValueChange={(v) => setFormPriority(v as TodoPriority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TODO_PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>截止日期</Label>
                <Input
                  type="date"
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>關聯員工（選填）</Label>
                <Input
                  value={formEmployee}
                  onChange={(e) => setFormEmployee(e.target.value)}
                  placeholder="員工姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Select
                  value={formStatus}
                  onValueChange={(v) => setFormStatus(v as TodoStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TODO_STATUS.filter((s) => s.value !== 'overdue').map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-3 rounded-md border border-border/70 bg-accent/40 p-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Repeat className="size-4 text-primary" />
                重複設定
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>重複頻率</Label>
                  <Select
                    value={formRepeatType}
                    onValueChange={(v) => setFormRepeatType(v as TodoRepeatType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TODO_REPEAT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {(formRepeatType === 'everyNDays' || formRepeatType === 'everyNWeeks') && (
                  <div className="space-y-2">
                    <Label>{formRepeatType === 'everyNDays' ? '每幾天' : '每幾週'}</Label>
                    <Input
                      type="number"
                      min={1}
                      value={formRepeatInterval}
                      onChange={(e) => setFormRepeatInterval(Number(e.target.value))}
                    />
                  </div>
                )}
                {formRepeatType === 'monthly' && (
                  <div className="space-y-2">
                    <Label>每月幾號</Label>
                    <Input
                      type="number"
                      min={1}
                      max={31}
                      value={formRepeatDayOfMonth}
                      onChange={(e) => setFormRepeatDayOfMonth(Number(e.target.value))}
                    />
                  </div>
                )}
              </div>
              {formRepeatType !== 'none' && (
                <p className="text-xs text-muted-foreground">
                  任務標記完成後，系統會自動建立下一次待辦。
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>{editing ? '儲存' : '建立'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
