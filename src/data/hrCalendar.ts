import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

export type HrCalendarEventType =
  | 'onboarding'
  | 'offboarding'
  | 'interview'
  | 'probation'
  | 'payroll'
  | 'attendance'
  | 'training'
  | 'other';

export interface IHrCalendarEvent {
  id: string;
  title: string;
  type: HrCalendarEventType;
  date: string;
  time?: string;
  ownerName?: string;
  note?: string;
  done: boolean;
  createdAt: string;
  updatedAt: string;
}

export const HR_CALENDAR_EVENT_TYPES: { value: HrCalendarEventType; label: string }[] = [
  { value: 'onboarding', label: '到職' },
  { value: 'offboarding', label: '離職' },
  { value: 'interview', label: '面試' },
  { value: 'probation', label: '試用期' },
  { value: 'payroll', label: '薪資' },
  { value: 'attendance', label: '考勤' },
  { value: 'training', label: '訓練' },
  { value: 'other', label: '其他' },
];

const STORAGE_KEY = '__hr_workbench_hrCalendar';

export function initHrCalendarEvents(): IHrCalendarEvent[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IHrCalendarEvent[];
  } catch {
    /* ignore */
  }
  return [];
}

export { STORAGE_KEY as HR_CALENDAR_STORAGE_KEY };
