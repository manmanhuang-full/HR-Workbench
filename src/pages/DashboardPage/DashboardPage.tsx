import { Link } from 'react-router-dom';
import { AlertCircle, CalendarClock, CheckSquare, ClipboardCheck, ClipboardList, FileText, Network, Plus, UserRoundCheck, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
import { buildReminderItems, checklistProgress, effectiveTodoStatus, todayKey } from '@/lib/hrMetrics';

export default function DashboardPage() {
  const [todos] = useLocalStorage<ITodo[]>(TODO_STORAGE_KEY, initTodoList);
  const [attendance] = useLocalStorage<IAttendanceRecord[]>(ATTENDANCE_STORAGE_KEY, initAttendanceList);
  const [checklists] = useLocalStorage<IChecklist[]>(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [employeeEvents] = useLocalStorage<IEmployeeEvent[]>(EMPLOYEE_STORAGE_KEY, initEmployeeEvents);
  const [documents] = useLocalStorage<IDocumentTrack[]>(DOCUMENT_STORAGE_KEY, initDocumentTracks);
  const [calendarEvents] = useLocalStorage<IHrCalendarEvent[]>(HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents);
  const [recruitingCandidates] = useLocalStorage<IRecruitingCandidate[]>(RECRUITING_STORAGE_KEY, initRecruitingCandidates);

  const today = todayKey();
  const effectiveTodos = todos.map((todo) => ({ ...todo, status: effectiveTodoStatus(todo) }));
  const todayTodos = effectiveTodos.filter((todo) => todo.status !== 'done' && todo.dueDate === today);
  const overdueTodos = effectiveTodos.filter((todo) => todo.status === 'overdue');
  const activeChecklists = checklists.filter((checklist) => checklist.status !== 'done');
  const openEmployeeEvents = employeeEvents.filter((event) => event.status !== 'done');
  const missingDocuments = documents.filter((track) => track.items.some((item) => item.status === 'missing'));
  const activeRecruiting = recruitingCandidates.filter((candidate) => !['錄取', '婉拒', '人才庫'].includes(candidate.stage));
  const reminders = buildReminderItems({ todos, attendance, checklists, employeeEvents, documents, calendarEvents, recruitingCandidates }).slice(0, 6);

  const quickLinks = [
    { label: '新增待辦', href: '/todo', icon: Plus },
    { label: '產生清單', href: '/sop', icon: ClipboardCheck },
    { label: '人員追蹤', href: '/employees', icon: UserRoundCheck },
    { label: '查找範本', href: '/template', icon: FileText },
    { label: '招募看板', href: '/recruiting', icon: UsersRound },
    { label: '關聯地圖', href: '/relations', icon: Network },
    { label: '週回顧', href: '/weekly-review', icon: ClipboardList },
  ];

  return (
    <div className="mx-auto max-w-[1360px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-foreground">今日工作總覽</h1>
          <p className="mt-1 text-sm text-muted-foreground">把今天、逾期、待追蹤的 HR 事項集中在一張桌面上。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Button key={item.href} variant="secondary" size="sm" asChild className="gap-1.5">
                <Link to={item.href}>
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <MetricCard icon={CheckSquare} label="今日待辦" value={todayTodos.length} helper="今天要收口的事" />
        <MetricCard icon={AlertCircle} label="逾期事項" value={overdueTodos.length} helper="需要優先處理" tone="danger" />
        <MetricCard icon={ClipboardCheck} label="進行中清單" value={activeChecklists.length} helper="SOP 執行版" />
        <MetricCard icon={UserRoundCheck} label="人員追蹤" value={openEmployeeEvents.length} helper="未結案事件" />
        <MetricCard icon={FileText} label="文件未齊" value={missingDocuments.length} helper="需要補資料" />
        <MetricCard icon={UsersRound} label="招募追蹤" value={activeRecruiting.length} helper="進行中候選人" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">今天與逾期</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[...overdueTodos, ...todayTodos].slice(0, 8).map((todo) => (
              <Link key={todo.id} to="/todo" className="flex items-center justify-between rounded-md border border-border/70 bg-card px-3 py-2 transition-colors hover:bg-accent">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{todo.title}</div>
                  <div className="text-xs text-muted-foreground">{todo.employeeName || '未指定員工'} · {todo.dueDate}</div>
                </div>
                <Badge variant={todo.status === 'overdue' ? 'destructive' : 'secondary'}>
                  {todo.status === 'overdue' ? '逾期' : '今日'}
                </Badge>
              </Link>
            ))}
            {overdueTodos.length + todayTodos.length === 0 && (
              <EmptyLine text="今天沒有急件，可以先檢查本週流程和人員追蹤。" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">提醒中心摘要</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {reminders.map((item) => (
              <Link key={item.id} to={item.href} className="flex gap-3 rounded-md border border-border/70 px-3 py-2 hover:bg-accent">
                <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[11px]">{item.type}</Badge>
                    <span className="text-xs text-muted-foreground">{item.date}</span>
                  </div>
                  <div className="mt-1 truncate text-sm font-medium">{item.title}</div>
                </div>
              </Link>
            ))}
            {reminders.length === 0 && <EmptyLine text="目前沒有三天內到期或異常提醒。" />}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">進行中流程檢查清單</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {activeChecklists.slice(0, 4).map((checklist) => {
            const progress = checklistProgress(checklist);
            return (
              <Link key={checklist.id} to="/checklists" className="rounded-md border border-border/70 p-4 hover:bg-accent">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{checklist.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{checklist.employeeName || '未指定對象'} · {progress.done}/{progress.total} 完成</div>
                  </div>
                  <Badge variant="secondary">{progress.percent}%</Badge>
                </div>
                <Progress value={progress.percent} className="mt-3 h-2" />
              </Link>
            );
          })}
          {activeChecklists.length === 0 && <EmptyLine text="還沒有執行中的清單，可從 SOP 產生第一份。" />}
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, helper, tone = 'normal' }: { icon: typeof CheckSquare; label: string; value: number; helper: string; tone?: 'normal' | 'danger' }) {
  return (
    <Card className={tone === 'danger' && value > 0 ? 'border-destructive/35 bg-destructive/5' : ''}>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex size-10 items-center justify-center rounded-md bg-accent text-primary">
          <Icon className="size-5" />
        </div>
        <div>
          <div className="text-2xl font-semibold">{value}</div>
          <div className="text-sm font-medium">{label}</div>
          <div className="text-xs text-muted-foreground">{helper}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <div className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{text}</div>;
}
