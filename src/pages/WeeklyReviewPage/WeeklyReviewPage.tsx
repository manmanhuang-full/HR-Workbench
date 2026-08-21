import { useMemo } from 'react';
import { Copy, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { TODO_STORAGE_KEY, initTodoList } from '@/data/todo';
import type { ITodo } from '@/data/todo';
import { ATTENDANCE_STORAGE_KEY, initAttendanceList } from '@/data/attendance';
import type { IAttendanceRecord } from '@/data/attendance';
import { CHECKLIST_STORAGE_KEY, initChecklistList } from '@/data/checklist';
import type { IChecklist } from '@/data/checklist';
import { EMPLOYEE_STORAGE_KEY, initEmployeeEvents } from '@/data/employee';
import type { IEmployeeEvent } from '@/data/employee';
import { DOCUMENT_STORAGE_KEY, initDocumentTracks } from '@/data/documentStatus';
import type { IDocumentTrack } from '@/data/documentStatus';
import { HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents } from '@/data/hrCalendar';
import type { IHrCalendarEvent } from '@/data/hrCalendar';
import { RECRUITING_STORAGE_KEY, initRecruitingCandidates } from '@/data/recruiting';
import type { IRecruitingCandidate } from '@/data/recruiting';
import { buildReminderItems, effectiveTodoStatus } from '@/lib/hrMetrics';

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getWeekRange() {
  const today = new Date();
  const day = today.getDay() || 7;
  const start = new Date(today);
  start.setDate(today.getDate() - day + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const nextEnd = new Date(end);
  nextEnd.setDate(end.getDate() + 7);
  return { start: toDateKey(start), end: toDateKey(end), nextEnd: toDateKey(nextEnd) };
}

export default function WeeklyReviewPage() {
  const [todos] = useLocalStorage<ITodo[]>(TODO_STORAGE_KEY, initTodoList);
  const [attendance] = useLocalStorage<IAttendanceRecord[]>(ATTENDANCE_STORAGE_KEY, initAttendanceList);
  const [checklists] = useLocalStorage<IChecklist[]>(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [employeeEvents] = useLocalStorage<IEmployeeEvent[]>(EMPLOYEE_STORAGE_KEY, initEmployeeEvents);
  const [documents] = useLocalStorage<IDocumentTrack[]>(DOCUMENT_STORAGE_KEY, initDocumentTracks);
  const [calendarEvents] = useLocalStorage<IHrCalendarEvent[]>(HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents);
  const [recruitingCandidates] = useLocalStorage<IRecruitingCandidate[]>(RECRUITING_STORAGE_KEY, initRecruitingCandidates);
  const range = getWeekRange();

  const review = useMemo(() => {
    const weekTodos = todos.filter((todo) => todo.dueDate >= range.start && todo.dueDate <= range.end);
    const doneTodos = weekTodos.filter((todo) => todo.status === 'done');
    const overdueTodos = todos.filter((todo) => effectiveTodoStatus(todo) === 'overdue');
    const weekAttendance = attendance.filter((record) => record.date >= range.start && record.date <= range.end);
    const missingDocs = documents.filter((track) => track.items.some((item) => item.status === 'missing'));
    const activeChecklists = checklists.filter((checklist) => checklist.status !== 'done');
    const activePeople = employeeEvents.filter((event) => event.status !== 'done');
    const recruitingByStage = recruitingCandidates.reduce<Record<string, number>>((acc, candidate) => {
      acc[candidate.stage] = (acc[candidate.stage] || 0) + 1;
      return acc;
    }, {});
    const nextWeekCalendar = calendarEvents.filter((event) => !event.done && event.date > range.end && event.date <= range.nextEnd);
    const reminders = buildReminderItems({ todos, attendance, checklists, employeeEvents, documents, calendarEvents, recruitingCandidates }).slice(0, 8);

    return { weekTodos, doneTodos, overdueTodos, weekAttendance, missingDocs, activeChecklists, activePeople, recruitingByStage, nextWeekCalendar, reminders };
  }, [attendance, calendarEvents, checklists, documents, employeeEvents, recruitingCandidates, range.end, range.nextEnd, range.start, todos]);

  const summaryText = [
    `HR 週回顧（${range.start} 至 ${range.end}）`,
    '',
    `完成待辦：${review.doneTodos.length}/${review.weekTodos.length}`,
    `逾期待處理：${review.overdueTodos.length}`,
    `本週考勤紀錄：${review.weekAttendance.length}`,
    `進行中檢查清單：${review.activeChecklists.length}`,
    `未結案人員事件：${review.activePeople.length}`,
    `文件未齊：${review.missingDocs.length}`,
    '',
    '招募狀態：',
    ...Object.entries(review.recruitingByStage).map(([stage, count]) => `- ${stage}：${count}`),
    '',
    '下週提醒：',
    ...review.nextWeekCalendar.map((event) => `- ${event.date} ${event.title}`),
    '',
    '優先確認事項：',
    ...review.reminders.map((item) => `- ${item.type}｜${item.date}｜${item.title}`),
  ].join('\n');

  const copySummary = async () => {
    await navigator.clipboard.writeText(summaryText);
    toast.success('週回顧已複製');
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-xl font-semibold">每週 HR 回顧</h1>
          <p className="mt-1 text-sm text-muted-foreground">{range.start} 至 {range.end} · 自動整理本週完成、風險與下週提醒。</p>
        </div>
        <Button onClick={copySummary} className="gap-1.5">
          <Copy className="size-4" />
          複製摘要
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric label="完成待辦" value={`${review.doneTodos.length}/${review.weekTodos.length}`} />
        <Metric label="逾期待處理" value={review.overdueTodos.length} />
        <Metric label="文件未齊" value={review.missingDocs.length} />
        <Metric label="下週行事曆" value={review.nextWeekCalendar.length} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader><CardTitle className="text-base">本週摘要</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Line label="本週考勤紀錄" value={`${review.weekAttendance.length} 筆`} />
            <Line label="進行中檢查清單" value={`${review.activeChecklists.length} 份`} />
            <Line label="未結案人員事件" value={`${review.activePeople.length} 件`} />
            <div className="pt-2">
              <div className="mb-2 text-xs text-muted-foreground">招募狀態</div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(review.recruitingByStage).map(([stage, count]) => (
                  <Badge key={stage} variant="outline">{stage} {count}</Badge>
                ))}
                {Object.keys(review.recruitingByStage).length === 0 && <Badge variant="outline">尚無招募資料</Badge>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">優先確認事項</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {review.reminders.map((item) => (
              <div key={item.id} className="rounded-md border border-border/70 px-3 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.level === 'high' ? 'destructive' : 'secondary'}>{item.type}</Badge>
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                </div>
                <div className="mt-1 text-sm font-medium">{item.title}</div>
              </div>
            ))}
            {review.reminders.length === 0 && <div className="rounded-md border border-dashed border-border py-10 text-center text-sm text-muted-foreground">目前沒有急迫提醒。</div>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileText className="size-4 text-primary" />可複製文字預覽</CardTitle></CardHeader>
        <CardContent>
          <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap rounded-md bg-accent p-4 text-sm leading-relaxed text-foreground">{summaryText}</pre>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-2xl font-semibold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border/70 px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
