import { useMemo, useState } from 'react';
import { FileCheck2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { DOCUMENT_STORAGE_KEY, initDocumentTracks } from '@/data/documentStatus';
import type { IDocumentTrack } from '@/data/documentStatus';

export default function DocumentPage() {
  const [tracks, setTracks] = useLocalStorage<IDocumentTrack[]>(DOCUMENT_STORAGE_KEY, initDocumentTracks);
  const [open, setOpen] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [scenario, setScenario] = useState('新人到職');
  const [dueDate, setDueDate] = useState('');
  const [remark, setRemark] = useState('');
  const [itemsText, setItemsText] = useState('身分證影本\n銀行帳戶影本\n最高學歷證明\n離職證明\n勞動契約');

  const stats = useMemo(() => {
    const total = tracks.reduce((sum, track) => sum + track.items.length, 0);
    const missing = tracks.reduce((sum, track) => sum + track.items.filter((item) => item.status === 'missing').length, 0);
    return { total, missing, done: total - missing };
  }, [tracks]);

  const save = () => {
    if (!ownerName.trim()) {
      toast.error('請輸入對象姓名');
      return;
    }
    const now = new Date().toISOString();
    const items = itemsText.split('\n').map((title) => title.trim()).filter(Boolean);
    const track: IDocumentTrack = {
      id: `doc_${Date.now()}`,
      ownerName: ownerName.trim(),
      scenario,
      dueDate: dueDate || undefined,
      remark: remark || undefined,
      items: items.map((title, index) => ({ id: `docitem_${Date.now()}_${index}`, title, status: 'missing' })),
      createdAt: now,
      updatedAt: now,
    };
    setTracks((prev) => [track, ...prev]);
    setOpen(false);
    setOwnerName('');
    setRemark('');
    toast.success('已建立文件追蹤');
  };

  const toggleItem = (trackId: string, itemId: string) => {
    setTracks((prev) =>
      prev.map((track) =>
        track.id === trackId
          ? {
              ...track,
              items: track.items.map((item) =>
                item.id === itemId
                  ? { ...item, status: item.status === 'received' ? 'missing' : 'received' }
                  : item,
              ),
              updatedAt: new Date().toISOString(),
            }
          : track,
      ),
    );
  };

  const deleteTrack = (id: string) => {
    setTracks((prev) => prev.filter((track) => track.id !== id));
    toast.success('已刪除文件追蹤');
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-xl font-semibold">文件收齊狀態</h1>
          <p className="mt-1 text-sm text-muted-foreground">追蹤新人、離職、請假、補卡等資料是否已收齊。</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-1.5"><Plus className="size-4" />新增追蹤</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Metric label="文件總數" value={stats.total} />
        <Metric label="已收齊" value={stats.done} />
        <Metric label="未收" value={stats.missing} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tracks.map((track) => {
          const received = track.items.filter((item) => item.status === 'received').length;
          return (
            <Card key={track.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-start justify-between gap-3 text-base">
                  <span>{track.ownerName}</span>
                  <Badge variant={received === track.items.length ? 'secondary' : 'outline'}>{received}/{track.items.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{track.scenario}</Badge>
                  {track.dueDate && <Badge variant="outline">期限 {track.dueDate}</Badge>}
                </div>
                {track.remark && <p className="text-sm text-muted-foreground">{track.remark}</p>}
                <div className="space-y-2">
                  {track.items.map((item) => (
                    <label key={item.id} className="flex items-center gap-2 rounded-md border border-border/70 px-3 py-2 text-sm">
                      <Checkbox checked={item.status === 'received'} onCheckedChange={() => toggleItem(track.id, item.id)} />
                      <span className={item.status === 'received' ? 'text-muted-foreground line-through' : ''}>{item.title}</span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-end border-t border-border/60 pt-3">
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="size-8"><Trash2 className="size-4" /></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>刪除這組文件追蹤？</AlertDialogTitle><AlertDialogDescription>已收/未收狀態會一併移除。</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction onClick={() => deleteTrack(track.id)}>刪除</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {tracks.length === 0 && <Empty title="尚未建立文件追蹤" />}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>新增文件追蹤</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2 md:grid-cols-2">
            <Field label="對象姓名"><Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></Field>
            <Field label="情境"><Input value={scenario} onChange={(e) => setScenario(e.target.value)} /></Field>
            <Field label="期限"><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></Field>
            <Field label="備註"><Input value={remark} onChange={(e) => setRemark(e.target.value)} /></Field>
            <div className="space-y-2 md:col-span-2"><Label>文件項目（一行一項）</Label><Textarea rows={6} value={itemsText} onChange={(e) => setItemsText(e.target.value)} /></div>
          </div>
          <DialogFooter><Button variant="secondary" onClick={() => setOpen(false)}>取消</Button><Button onClick={save}>儲存</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <Card><CardContent className="p-4"><div className="text-2xl font-semibold">{value}</div><div className="text-sm text-muted-foreground">{label}</div></CardContent></Card>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}

function Empty({ title }: { title: string }) {
  return <Card className="border-dashed md:col-span-2 xl:col-span-3"><CardContent className="flex flex-col items-center justify-center py-16"><FileCheck2 className="mb-3 size-8 text-muted-foreground" /><div className="text-sm font-medium">{title}</div></CardContent></Card>;
}
