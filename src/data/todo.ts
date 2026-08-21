import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

// EXPORTS: ITodo, TODO_PRIORITIES, TODO_STATUS, initTodoList
export type TodoPriority = 'high' | 'mid' | 'low';
export type TodoStatus = 'pending' | 'inProgress' | 'done' | 'overdue';
export type TodoRepeatType = 'none' | 'daily' | 'everyNDays' | 'weekly' | 'everyNWeeks' | 'monthly' | 'yearly';

export interface ITodoRecurrence {
  type: TodoRepeatType;
  interval?: number;
  dayOfMonth?: number;
}

export interface ITodo {
  id: string;
  title: string;
  note?: string;
  priority: TodoPriority;
  dueDate: string; // YYYY-MM-DD，可空白
  employeeName?: string;
  relatedSopId?: string;
  relatedSopStep?: string;
  status: TodoStatus;
  recurrence?: ITodoRecurrence;
  recurrenceParentId?: string;
  createdAt: string;
}

export const TODO_PRIORITIES: { value: TodoPriority; label: string; color: string }[] = [
  { value: 'high', label: '高', color: 'text-destructive' },
  { value: 'mid', label: '中', color: 'text-warning' },
  { value: 'low', label: '低', color: 'text-muted-foreground' },
];

export const TODO_STATUS: { value: TodoStatus; label: string }[] = [
  { value: 'pending', label: '待處理' },
  { value: 'inProgress', label: '進行中' },
  { value: 'done', label: '已完成' },
  { value: 'overdue', label: '已逾期' },
];

export const TODO_REPEAT_OPTIONS: { value: TodoRepeatType; label: string }[] = [
  { value: 'none', label: '不重複' },
  { value: 'daily', label: '每天' },
  { value: 'everyNDays', label: '每幾天' },
  { value: 'weekly', label: '每週' },
  { value: 'everyNWeeks', label: '每幾週' },
  { value: 'monthly', label: '每月幾號' },
  { value: 'yearly', label: '每年' },
];

const STORAGE_KEY = '__hr_workbench_todoList';

export function initTodoList(): ITodo[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as ITodo[];
  } catch {
    /* ignore */
  }
  return [];
}

export { STORAGE_KEY as TODO_STORAGE_KEY };
