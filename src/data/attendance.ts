import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

// EXPORTS: IAttendanceRecord, ATTENDANCE_TYPES, initAttendanceList
export type AttendanceType = 'attend' | 'leave' | 'overtime' | 'late' | 'missing';

export interface IAttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  type: AttendanceType;
  duration?: number; // 小時
  reason?: string;
  remark?: string;
  createdAt: string;
}

export const ATTENDANCE_TYPES: { value: AttendanceType; label: string }[] = [
  { value: 'attend', label: '正常出勤' },
  { value: 'leave', label: '請假' },
  { value: 'overtime', label: '加班' },
  { value: 'late', label: '遲到' },
  { value: 'missing', label: '漏打卡' },
];

const STORAGE_KEY = '__hr_workbench_attendance';

export function initAttendanceList(): IAttendanceRecord[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IAttendanceRecord[];
  } catch {
    /* ignore */
  }
  return [];
}

export { STORAGE_KEY as ATTENDANCE_STORAGE_KEY };
