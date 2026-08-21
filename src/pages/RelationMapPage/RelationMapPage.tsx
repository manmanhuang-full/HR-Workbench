import { Link } from 'react-router-dom';
import { GitBranch, Link2, UserRoundCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SOP_STORAGE_KEY, initSopList } from '@/data/sop-init';
import type { ISop } from '@/data/sop';
import { QA_STORAGE_KEY, initQaList } from '@/data/qa';
import type { IQa } from '@/data/qa';
import { TEMPLATE_STORAGE_KEY, initTemplateList } from '@/data/template';
import type { ITemplate } from '@/data/template';
import { TODO_STORAGE_KEY, initTodoList } from '@/data/todo';
import type { ITodo } from '@/data/todo';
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

export default function RelationMapPage() {
  const [sops] = useLocalStorage<ISop[]>(SOP_STORAGE_KEY, initSopList);
  const [qas] = useLocalStorage<IQa[]>(QA_STORAGE_KEY, initQaList);
  const [templates] = useLocalStorage<ITemplate[]>(TEMPLATE_STORAGE_KEY, initTemplateList);
  const [todos] = useLocalStorage<ITodo[]>(TODO_STORAGE_KEY, initTodoList);
  const [checklists] = useLocalStorage<IChecklist[]>(CHECKLIST_STORAGE_KEY, initChecklistList);
  const [employeeEvents] = useLocalStorage<IEmployeeEvent[]>(EMPLOYEE_STORAGE_KEY, initEmployeeEvents);
  const [documents] = useLocalStorage<IDocumentTrack[]>(DOCUMENT_STORAGE_KEY, initDocumentTracks);
  const [calendarEvents] = useLocalStorage<IHrCalendarEvent[]>(HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents);
  const [recruitingCandidates] = useLocalStorage<IRecruitingCandidate[]>(RECRUITING_STORAGE_KEY, initRecruitingCandidates);

  const people = Array.from(
    new Set([
      ...employeeEvents.map((event) => event.employeeName),
      ...documents.map((track) => track.ownerName),
      ...calendarEvents.map((event) => event.ownerName || ''),
      ...recruitingCandidates.map((candidate) => candidate.candidateName),
      ...todos.map((todo) => todo.employeeName || ''),
    ].filter(Boolean)),
  );

  return (
    <div className="mx-auto max-w-[1360px] space-y-6">
      <div>
        <h1 className="text-xl font-semibold">模組關聯地圖</h1>
        <p className="mt-1 text-sm text-muted-foreground">把 SOP、QA、範本、待辦、文件、人員、招募放在同一張脈絡表裡。</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GitBranch className="size-4 text-primary" />
              SOP 關聯
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sops.slice(0, 10).map((sop) => {
              const relatedTodos = todos.filter((todo) => todo.relatedSopId === sop.id);
              const relatedChecklists = checklists.filter((checklist) => checklist.relatedSopId === sop.id);
              const relatedQas = qas.filter((qa) => qa.category.includes(sop.category.slice(0, 2)) || sop.title.includes(qa.category.slice(0, 2)));
              const relatedTemplates = templates.filter((template) => sop.steps.some((step) => step.requiredFiles.some((file) => template.title.includes(file.slice(0, 2)) || file.includes(template.title.slice(0, 2)))));

              return (
                <div key={sop.id} className="rounded-md border border-border/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link to={`/sop/${sop.id}`} className="text-sm font-medium hover:text-primary">{sop.title}</Link>
                      <div className="mt-1 text-xs text-muted-foreground">{sop.category} · {sop.steps.length} 個步驟</div>
                    </div>
                    <Badge variant="secondary">{relatedTodos.length + relatedChecklists.length + relatedQas.length + relatedTemplates.length}</Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ModuleLink href="/todo" label={`待辦 ${relatedTodos.length}`} />
                    <ModuleLink href="/checklists" label={`清單 ${relatedChecklists.length}`} />
                    <ModuleLink href="/qa" label={`QA ${relatedQas.length}`} />
                    <ModuleLink href="/template" label={`範本 ${relatedTemplates.length}`} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRoundCheck className="size-4 text-primary" />
              人員關聯
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {people.map((name) => {
              const personTodos = todos.filter((todo) => todo.employeeName === name);
              const personDocs = documents.filter((track) => track.ownerName === name);
              const personEvents = employeeEvents.filter((event) => event.employeeName === name);
              const personCalendar = calendarEvents.filter((event) => event.ownerName === name);
              const personRecruiting = recruitingCandidates.filter((candidate) => candidate.candidateName === name);

              return (
                <div key={name} className="rounded-md border border-border/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-medium">{name}</div>
                    <Badge variant="secondary">{personTodos.length + personDocs.length + personEvents.length + personCalendar.length + personRecruiting.length}</Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ModuleLink href="/employees" label={`事件 ${personEvents.length}`} />
                    <ModuleLink href="/documents" label={`文件 ${personDocs.length}`} />
                    <ModuleLink href="/todo" label={`待辦 ${personTodos.length}`} />
                    <ModuleLink href="/hr-calendar" label={`行事曆 ${personCalendar.length}`} />
                    <ModuleLink href="/recruiting" label={`招募 ${personRecruiting.length}`} />
                  </div>
                </div>
              );
            })}
            {people.length === 0 && (
              <div className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">目前還沒有可關聯的人員資料。</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ModuleLink({ href, label }: { href: string; label: string }) {
  return (
    <Button variant="outline" size="sm" asChild className="h-7 gap-1 text-xs">
      <Link to={href}>
        <Link2 className="size-3.5" />
        {label}
      </Link>
    </Button>
  );
}
