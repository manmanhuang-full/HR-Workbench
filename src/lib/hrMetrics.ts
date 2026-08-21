import type { IAttendanceRecord } from '@/data/attendance';
import type { IChecklist } from '@/data/checklist';
import type { IEmployeeEvent } from '@/data/employee';
import type { IDocumentTrack } from '@/data/documentStatus';
import type { IHrCalendarEvent } from '@/data/hrCalendar';
import type { IRecruitingCandidate } from '@/data/recruiting';
import type { ITodo, TodoStatus } from '@/data/todo';

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysKey(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function isTodoOverdue(todo: ITodo) {
  return Boolean(todo.dueDate) && todo.status !== 'done' && todo.dueDate < todayKey();
}

export function effectiveTodoStatus(todo: ITodo): TodoStatus {
  return isTodoOverdue(todo) ? 'overdue' : todo.status;
}

export function checklistProgress(checklist: IChecklist) {
  const total = checklist.items.length;
  const done = checklist.items.filter((item) => item.done).length;
  return {
    total,
    done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export function buildReminderItems(params: {
  todos: ITodo[];
  attendance: IAttendanceRecord[];
  checklists: IChecklist[];
  employeeEvents: IEmployeeEvent[];
  documents?: IDocumentTrack[];
  calendarEvents?: IHrCalendarEvent[];
  recruitingCandidates?: IRecruitingCandidate[];
}) {
  const today = todayKey();
  const soon = addDaysKey(3);
  const reminders = [
    ...params.todos
      .filter((todo) => effectiveTodoStatus(todo) === 'overdue')
      .map((todo) => ({
        id: `todo-overdue-${todo.id}`,
        type: '待辦逾期',
        title: todo.title,
        date: todo.dueDate,
        level: 'high' as const,
        href: '/todo',
      })),
    ...params.todos
      .filter((todo) => todo.status !== 'done' && todo.dueDate && todo.dueDate >= today && todo.dueDate <= soon)
      .map((todo) => ({
        id: `todo-soon-${todo.id}`,
        type: todo.dueDate === today ? '今日待辦' : '即將到期',
        title: todo.title,
        date: todo.dueDate,
        level: todo.dueDate === today ? ('mid' as const) : ('low' as const),
        href: '/todo',
      })),
    ...params.attendance
      .filter((record) => record.type === 'missing')
      .map((record) => ({
        id: `attendance-${record.id}`,
        type: '考勤異常',
        title: record.remark || '漏打卡待處理',
        date: record.date,
        level: 'high' as const,
        href: '/attendance',
      })),
    ...params.checklists
      .filter((checklist) => checklist.status !== 'done' && checklist.dueDate && checklist.dueDate <= soon)
      .map((checklist) => ({
        id: `checklist-${checklist.id}`,
        type: '清單追蹤',
        title: checklist.title,
        date: checklist.dueDate || '',
        level: checklist.dueDate && checklist.dueDate < today ? ('high' as const) : ('mid' as const),
        href: '/checklists',
      })),
    ...params.employeeEvents
      .filter(
        (event) =>
          event.status !== 'done' &&
          event.nextFollowUpDate &&
          event.nextFollowUpDate <= soon,
      )
      .map((event) => ({
        id: `employee-${event.id}`,
        type: '人員追蹤',
        title: `${event.employeeName} · ${event.eventType}`,
        date: event.nextFollowUpDate || '',
        level: event.nextFollowUpDate && event.nextFollowUpDate < today ? ('high' as const) : ('mid' as const),
        href: '/employees',
      })),
    ...(params.documents || [])
      .filter((track) => track.dueDate && track.dueDate <= soon && track.items.some((item) => item.status === 'missing'))
      .map((track) => ({
        id: `document-${track.id}`,
        type: '文件未齊',
        title: `${track.ownerName} · ${track.scenario}`,
        date: track.dueDate || '',
        level: track.dueDate && track.dueDate < today ? ('high' as const) : ('mid' as const),
        href: '/documents',
      })),
    ...(params.calendarEvents || [])
      .filter((event) => !event.done && event.date <= soon)
      .map((event) => ({
        id: `calendar-${event.id}`,
        type: '行事曆',
        title: event.title,
        date: event.date,
        level: event.date < today ? ('high' as const) : event.date === today ? ('mid' as const) : ('low' as const),
        href: '/hr-calendar',
      })),
    ...(params.recruitingCandidates || [])
      .filter(
        (candidate) =>
          !['錄取', '婉拒', '人才庫'].includes(candidate.stage) &&
          candidate.interviewDate &&
          candidate.interviewDate <= soon,
      )
      .map((candidate) => ({
        id: `recruit-${candidate.id}`,
        type: '招募追蹤',
        title: `${candidate.candidateName} · ${candidate.jobTitle}`,
        date: candidate.interviewDate || '',
        level: candidate.interviewDate && candidate.interviewDate < today ? ('high' as const) : ('mid' as const),
        href: '/recruiting',
      })),
  ];

  return reminders.sort((a, b) => {
    const levelOrder = { high: 0, mid: 1, low: 2 };
    if (levelOrder[a.level] !== levelOrder[b.level]) {
      return levelOrder[a.level] - levelOrder[b.level];
    }
    return a.date.localeCompare(b.date);
  });
}
