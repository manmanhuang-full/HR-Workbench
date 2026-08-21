import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Plus, Trash2, UserRoundCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { EMPLOYEE_EVENT_TYPES, EMPLOYEE_STORAGE_KEY, initEmployeeEvents } from '@/data/employee';
import type { EmployeeEventStatus, IEmployeeEvent } from '@/data/employee';

const STATUS_LABEL: Record<EmployeeEventStatus, string> = {
  tracking: '追蹤中',
  waiting: '待確認',
  done: '已結案',
};

export default function EmployeePage() {
  const [events, setEvents] = useLocalStorage<IEmployeeEvent[]>(EMPLOYEE_STORAGE_KEY, initEmployeeEvents);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IEmployeeEvent | null>(null);
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState('');
  const [eventType, setEventType] = useState(EMPLOYEE_EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [status, setStatus] = useState<EmployeeEventStatus>('tracking');
  const [notes, setNotes] = useState('');
  const [documentsText, setDocumentsText] = useState('身分資料\n申請表單\n主管確認');

  const sorted = useMemo(
    () =>
      [...events].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'done' ? 1 : -1;
        return (a.nextFollowUpDate || '9999-99-99').localeCompare(b.nextFollowUpDate || '9999-99-99');
      }),
    [events],
  );
  const openCount = events.filter((event) => event.status !== 'done').length;

  const reset = () => {
    setEditing(null);
    setName('');
    setDepartment('');
    setRole('');
    setEventType(EMPLOYEE_EVENT_TYPES[0]);
    setEventDate('');
    setNextFollowUpDate('');
    setStatus('tracking');
    setNotes('');
    setDocumentsText('身分資料\n申請表單\n主管確認');
  };

  const openCreate = () => {
    reset();
    setDialogOpen(true);
  };

  const openEdit = (event: IEmployeeEvent) => {
    setEditing(event);
    setName(event.employeeName);
    setDepartment(event.department || '');
    setRole(event.role || '');
    setEventType(event.eventType);
    setEventDate(event.eventDate || '');
    setNextFollowUpDate(event.nextFollowUpDate || '');
    setStatus(event.status);
    setNotes(event.notes || '');
    setDocumentsText(event.documents.map((doc) => doc.title).join('\n'));
    setDialogOpen(true);
  };

  const save = () => {
    if (!name.trim()) {
      toast.error('請輸入員工姓名');
      return;
    }
    const now = new Date().toISOString();
    const documentTitles = documentsText.split('\n').map((item) => item.trim()).filter(Boolean);
    if (editing) {
      setEvents((prev) =>
        prev.map((event) =>
          event.id === editing.id
            ? {
                ...event,
                employeeName: name.trim(),
                department: department || undefined,
                role: role || undefined,
                eventType,
                eventDate: eventDate || undefined,
                nextFollowUpDate: nextFollowUpDate || undefined,
                status,
                notes: notes || undefined,
                documents: documentTitles.map((title, index) => ({
                  id: editing.documents[index]?.id || `empdoc_${Date.now()}_${index}`,
                  title,
                  done: editing.documents.find((doc) => doc.title === title)?.done || false,
                })),
                updatedAt: now,
              }
            : event,
        ),
      );
      toast.success('已更新人員追蹤');
    } else {
      const newEvent: IEmployeeEvent = {
        id: `employee_${Date.now()}`,
        employeeName: name.trim(),
        department: department || undefined,
        role: role || undefined,
        eventType,
        eventDate: eventDate || undefined,
        nextFollowUpDate: nextFollowUpDate || undefined,
        status,
        notes: notes || undefined,
        documents: documentTitles.map((title, index) => ({
          id: `empdoc_${Date.now()}_${index}`,
          title,
          done: false,
        })),
        createdAt: now,
        updatedAt: now,
      };
      setEvents((prev) => [newEvent, ...prev]);
      toast.success('已建立人員追蹤');
    }
    setDialogOpen(false);
    reset();
  };

  const toggleDoc = (eventId: string, docId: string) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === eventId
          ? {
              ...event,
              documents: event.documents.map((doc) => (doc.id === docId ? { ...doc, done: !doc.done } : doc)),
              updatedAt: new Date().toISOString(),
            }
          : event,
      ),
    );
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((event) => event.id !== id));
    toast.success('已刪除追蹤事件');
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">員工事件追蹤</h1>
          <p className="mt-1 text-sm text-muted-foreground">追蹤到職、離職、試用期、考勤與資料收齊狀態。</p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" />
          新增追蹤
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="未結案" value={openCount} />
        <SummaryCard label="待確認" value={events.filter((event) => event.status === 'waiting').length} />
        <SummaryCard label="文件未齊" value={events.filter((event) => event.documents.some((doc) => !doc.done)).length} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sorted.map((event) => {
          const doneDocs = event.documents.filter((doc) => doc.done).length;
          return (
            <Card key={event.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-start justify-between gap-3 text-base">
                  <button onClick={() => openEdit(event)} className="min-w-0 text-left hover:text-primary">
                    <span className="block truncate">{event.employeeName}</span>
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">{event.department || '未填部門'} · {event.role || '未填職稱'}</span>
                  </button>
                  <Badge variant={event.status === 'done' ? 'secondary' : 'outline'}>{STATUS_LABEL[event.status]}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="secondary">{event.eventType}</Badge>
                  {event.eventDate && <Badge variant="outline">事件 {event.eventDate}</Badge>}
                  {event.nextFollowUpDate && <Badge variant="outline">追蹤 {event.nextFollowUpDate}</Badge>}
                </div>
                {event.notes && <p className="text-sm leading-relaxed text-muted-foreground">{event.notes}</p>}
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground">文件收齊 {doneDocs}/{event.documents.length}</div>
                  {event.documents.map((doc) => (
                    <label key={doc.id} className="flex items-center gap-2 rounded-md border border-border/70 px-3 py-2 text-sm">
                      <Checkbox checked={doc.done} onCheckedChange={() => toggleDoc(event.id, doc.id)} />
                      <span className={doc.done ? 'text-muted-foreground line-through' : ''}>{doc.title}</span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-between border-t border-border/60 pt-3">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(event)}>編輯</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8">
                        <Trash2 className="size-4 text-muted-foreground" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>刪除這筆追蹤？</AlertDialogTitle>
                        <AlertDialogDescription>此員工事件與文件勾選狀態會被移除。</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteEvent(event.id)}>刪除</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {sorted.length === 0 && (
          <Card className="border-dashed md:col-span-2 xl:col-span-3">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <UserRoundCheck className="mb-3 size-8 text-muted-foreground" />
              <div className="text-sm font-medium">還沒有員工追蹤事件</div>
              <div className="mt-1 text-xs text-muted-foreground">可先建立試用期、到職或離職追蹤。</div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? '編輯追蹤' : '新增追蹤'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-2">
            <Field label="姓名"><Input value={name} onChange={(event) => setName(event.target.value)} /></Field>
            <Field label="事件類型">
              <Select value={eventType} onValueChange={setEventType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{EMPLOYEE_EVENT_TYPES.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="部門"><Input value={department} onChange={(event) => setDepartment(event.target.value)} /></Field>
            <Field label="職稱"><Input value={role} onChange={(event) => setRole(event.target.value)} /></Field>
            <Field label="事件日期"><Input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} /></Field>
            <Field label="下次追蹤"><Input type="date" value={nextFollowUpDate} onChange={(event) => setNextFollowUpDate(event.target.value)} /></Field>
            <Field label="狀態">
              <Select value={status} onValueChange={(value) => setStatus(value as EmployeeEventStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="tracking">追蹤中</SelectItem>
                  <SelectItem value="waiting">待確認</SelectItem>
                  <SelectItem value="done">已結案</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="文件清單（一行一項）">
              <Textarea value={documentsText} onChange={(event) => setDocumentsText(event.target.value)} rows={4} />
            </Field>
            <div className="space-y-2 md:col-span-2">
              <Label>備註</Label>
              <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} placeholder="記錄主管確認、員工回覆、下一步..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={save}>儲存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-2xl font-semibold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
