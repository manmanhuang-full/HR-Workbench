import { useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HR_CALENDAR_EVENT_TYPES, HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents } from '@/data/hrCalendar';
import type { HrCalendarEventType, IHrCalendarEvent } from '@/data/hrCalendar';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export default function HrCalendarPage() {
  const [events, setEvents] = useLocalStorage<IHrCalendarEvent[]>(HR_CALENDAR_STORAGE_KEY, initHrCalendarEvents);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<HrCalendarEventType>('interview');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [note, setNote] = useState('');
  const [completedOpen, setCompletedOpen] = useState(false);

  const monthEvents = useMemo(() => [...events].sort((a, b) => `${a.date}${a.time || ''}`.localeCompare(`${b.date}${b.time || ''}`)), [events]);
  const activeEvents = useMemo(() => monthEvents.filter((event) => !event.done), [monthEvents]);
  const completedEvents = useMemo(() => monthEvents.filter((event) => event.done), [monthEvents]);
  const grouped = useMemo(() => {
    const map = new Map<string, IHrCalendarEvent[]>();
    activeEvents.forEach((event) => map.set(event.date, [...(map.get(event.date) || []), event]));
    return Array.from(map.entries());
  }, [activeEvents]);
  const completedGrouped = useMemo(() => {
    const map = new Map<string, IHrCalendarEvent[]>();
    completedEvents.forEach((event) => map.set(event.date, [...(map.get(event.date) || []), event]));
    return Array.from(map.entries());
  }, [completedEvents]);

  const save = () => {
    if (!title.trim()) {
      toast.error('請輸入事項名稱');
      return;
    }
    const now = new Date().toISOString();
    setEvents((prev) => [
      { id: `cal_${Date.now()}`, title: title.trim(), type, date, time: time || undefined, ownerName: ownerName || undefined, note: note || undefined, done: false, createdAt: now, updatedAt: now },
      ...prev,
    ]);
    setOpen(false);
    setTitle('');
    setOwnerName('');
    setNote('');
    toast.success('已加入 HR 行事曆');
  };

  const toggle = (id: string) => setEvents((prev) => prev.map((event) => event.id === id ? { ...event, done: !event.done, updatedAt: new Date().toISOString() } : event));

  return (
    <div className="mx-auto max-w-[1120px] space-y-6">
      <div className="flex items-end justify-between">
        <div><h1 className="text-xl font-semibold">HR 行事曆</h1><p className="mt-1 text-sm text-muted-foreground">集中記錄面試、入離職、試用期、薪資、考勤截止日。</p></div>
        <Button onClick={() => setOpen(true)} className="gap-1.5"><Plus className="size-4" />新增事項</Button>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">時間軸</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {grouped.map(([day, items]) => (
            <div key={day} className="grid gap-3 md:grid-cols-[120px_1fr]">
              <div className="text-sm font-medium text-primary">{day}</div>
              <div className="space-y-2">
                {items.map((event) => <CalendarEventRow key={event.id} event={event} onToggle={toggle} />)}
              </div>
            </div>
          ))}
          {grouped.length === 0 && <div className="rounded-md border border-dashed border-border py-16 text-center text-sm text-muted-foreground"><CalendarDays className="mx-auto mb-3 size-8" />目前沒有待處理行事曆事項</div>}
        </CardContent>
      </Card>
      {completedEvents.length > 0 && (
        <Collapsible open={completedOpen} onOpenChange={setCompletedOpen}>
          <Card className="border-border/80 bg-accent/30">
            <CardHeader className="pb-3">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="h-auto w-full justify-between px-0 py-0 hover:bg-transparent">
                  <span className="flex items-center gap-2 text-base font-medium">
                    已完成事項
                    <Badge variant="secondary">{completedEvents.length}</Badge>
                  </span>
                  <ChevronDown className={`size-4 text-muted-foreground transition-transform ${completedOpen ? 'rotate-180' : ''}`} />
                </Button>
              </CollapsibleTrigger>
            </CardHeader>
            <CollapsibleContent>
              <CardContent className="space-y-4 pt-0">
                {completedGrouped.map(([day, items]) => (
                  <div key={day} className="grid gap-3 md:grid-cols-[120px_1fr]">
                    <div className="text-sm font-medium text-muted-foreground">{day}</div>
                    <div className="space-y-2">
                      {items.map((event) => <CalendarEventRow key={event.id} event={event} onToggle={toggle} />)}
                    </div>
                  </div>
                ))}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>新增 HR 行事曆事項</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-2">
            <Field label="事項名稱"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
            <Field label="類型"><Select value={type} onValueChange={(value) => setType(value as HrCalendarEventType)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{HR_CALENDAR_EVENT_TYPES.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></Field>
            <Field label="日期"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <Field label="時間"><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
            <Field label="對象"><Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></Field>
            <div className="space-y-2 md:col-span-2"><Label>備註</Label><Textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          </div>
          <DialogFooter><Button variant="secondary" onClick={() => setOpen(false)}>取消</Button><Button onClick={save}>儲存</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}

function CalendarEventRow({ event, onToggle }: { event: IHrCalendarEvent; onToggle: (id: string) => void }) {
  return (
    <label className="flex items-start gap-3 rounded-md border border-border/70 bg-card px-4 py-3">
      <Checkbox checked={event.done} onCheckedChange={() => onToggle(event.id)} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className={event.done ? 'text-sm font-medium text-muted-foreground line-through' : 'text-sm font-medium'}>
          {event.time ? `${event.time} · ` : ''}{event.title}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="secondary">{HR_CALENDAR_EVENT_TYPES.find((item) => item.value === event.type)?.label}</Badge>
          {event.ownerName && <Badge variant="outline">{event.ownerName}</Badge>}
        </div>
        {event.note && <p className="mt-2 text-sm text-muted-foreground">{event.note}</p>}
      </div>
    </label>
  );
}
