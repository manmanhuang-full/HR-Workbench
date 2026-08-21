import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, BellRing } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { TODO_STORAGE_KEY, initTodoList } from '@/data/todo';
import { ATTENDANCE_STORAGE_KEY, initAttendanceList } from '@/data/attendance';
import { CHECKLIST_STORAGE_KEY, initChecklistList } from '@/data/checklist';
import { EMPLOYEE_STORAGE_KEY, initEmployeeEvents } from '@/data/employee';
import { DOCUMENT_STORAGE_KEY, initDocumentTracks } from '@/data/documentStatus';
import { HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents } from '@/data/hrCalendar';
import { RECRUITING_STORAGE_KEY, initRecruitingCandidates } from '@/data/recruiting';
import { buildReminderItems } from '@/lib/hrMetrics';

export default function ReminderPage() {
  const [todos] = useLocalStorage(TODO_STORAGE_KEY, initTodoList);
  const [attendance] = useLocalStorage(ATTENDANCE_STORAGE_KEY, initAttendanceList);
  const [checklists] = useLocalStorage(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [employeeEvents] = useLocalStorage(EMPLOYEE_STORAGE_KEY, initEmployeeEvents);
  const [documents] = useLocalStorage(DOCUMENT_STORAGE_KEY, initDocumentTracks);
  const [calendarEvents] = useLocalStorage(HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents);
  const [recruitingCandidates] = useLocalStorage(RECRUITING_STORAGE_KEY, initRecruitingCandidates);
  const reminders = buildReminderItems({ todos, attendance, checklists, employeeEvents, documents, calendarEvents, recruitingCandidates });

  const groups = [
    { key: 'high', title: '優先處理', items: reminders.filter((item) => item.level === 'high') },
    { key: 'mid', title: '三天內確認', items: reminders.filter((item) => item.level === 'mid') },
    { key: 'low', title: '留意即可', items: reminders.filter((item) => item.level === 'low') },
  ];

  return (
    <div className="mx-auto max-w-[1120px] space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">提醒中心</h1>
        <p className="mt-1 text-sm text-muted-foreground">集中查看逾期、今日到期、三天內到期、考勤異常與人員追蹤。</p>
      </div>
      {groups.map((group) => (
        <Card key={group.key}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BellRing className="size-4 text-primary" />
              {group.title}
              <Badge variant="outline">{group.items.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {group.items.map((item) => (
              <Link key={item.id} to={item.href} className="flex items-center justify-between gap-3 rounded-md border border-border/70 px-4 py-3 transition-colors hover:bg-accent">
                <div className="flex min-w-0 items-start gap-3">
                  <AlertCircle className={item.level === 'high' ? 'mt-0.5 size-4 shrink-0 text-destructive' : 'mt-0.5 size-4 shrink-0 text-primary'} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-[11px]">{item.type}</Badge>
                      <span className="text-xs text-muted-foreground">{item.date}</span>
                    </div>
                    <div className="mt-1 truncate text-sm font-medium">{item.title}</div>
                  </div>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
            {group.items.length === 0 && (
              <div className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">目前沒有這類提醒。</div>
            )}
          </CardContent>
        </Card>
      ))}
      <div className="flex justify-end">
        <Button asChild variant="secondary">
          <Link to="/">回今日總覽</Link>
        </Button>
      </div>
    </div>
  );
}
