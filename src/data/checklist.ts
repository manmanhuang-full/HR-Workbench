import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import type { ISop } from '@/data/sop';

export type ChecklistStatus = 'active' | 'done';

export interface IChecklistItem {
  id: string;
  title: string;
  description?: string;
  requiredFiles: string[];
  attention?: string;
  pitfalls?: string;
  done: boolean;
  doneAt?: string;
}

export interface IChecklist {
  id: string;
  title: string;
  category: string;
  relatedSopId?: string;
  employeeName?: string;
  dueDate?: string;
  status: ChecklistStatus;
  items: IChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = '__hr_workbench_checklistList';

export function initChecklistList(): IChecklist[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IChecklist[];
  } catch {
    /* ignore */
  }
  return [];
}

export function createChecklistFromSop(sop: ISop): IChecklist {
  const now = new Date().toISOString();
  return {
    id: `checklist_${Date.now()}`,
    title: sop.title,
    category: sop.category,
    relatedSopId: sop.id,
    status: 'active',
    items: sop.steps.map((step, index) => ({
      id: `checkitem_${Date.now()}_${index}`,
      title: step.title,
      description: step.description,
      requiredFiles: step.requiredFiles,
      attention: step.attention,
      pitfalls: step.pitfalls,
      done: false,
    })),
    createdAt: now,
    updatedAt: now,
  };
}

export { STORAGE_KEY as CHECKLIST_STORAGE_KEY };
