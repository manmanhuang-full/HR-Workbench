import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

export type EmployeeEventStatus = 'tracking' | 'waiting' | 'done';

export interface IEmployeeEvent {
  id: string;
  employeeName: string;
  department?: string;
  role?: string;
  eventType: string;
  eventDate?: string;
  nextFollowUpDate?: string;
  status: EmployeeEventStatus;
  notes?: string;
  documents: {
    id: string;
    title: string;
    done: boolean;
  }[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = '__hr_workbench_employeeEvents';

export const EMPLOYEE_EVENT_TYPES = ['到職', '離職', '試用期', '調動', '考勤追蹤', '其他'];

export function initEmployeeEvents(): IEmployeeEvent[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IEmployeeEvent[];
  } catch {
    /* ignore */
  }
  return [];
}

export { STORAGE_KEY as EMPLOYEE_STORAGE_KEY };
