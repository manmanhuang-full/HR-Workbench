import { useState, useMemo } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  CalendarClock,
  Clock,
  AlertTriangle,
  Sun,
  Moon,
  Coffee,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  ATTENDANCE_STORAGE_KEY,
  initAttendanceList,
  ATTENDANCE_TYPES,
} from '@/data/attendance';
import type { IAttendanceRecord, AttendanceType } from '@/data/attendance';

function getMonthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

const typeIcon: Record<AttendanceType, typeof Sun> = {
  attend: Sun,
  leave: Coffee,
  overtime: Moon,
  late: Clock,
  missing: AlertTriangle,
};

const typeColor: Record<AttendanceType, string> = {
  attend: 'text-success',
  leave: 'text-info',
  overtime: 'text-primary',
  late: 'text-warning',
  missing: 'text-destructive',
};

export default function AttendancePage() {
  const [records, setRecords] = useLocalStorage<IAttendanceRecord[]>(
    ATTENDANCE_STORAGE_KEY,
    initAttendanceList,
  );
  const [monthKey, setMonthKey] = useState(getMonthKey(new Date()));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [quickType, setQuickType] = useState<AttendanceType | null>(null);
  const [editing, setEditing] = useState<IAttendanceRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 表單
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formType, setFormType] = useState<AttendanceType>('attend');
  const [formDuration, setFormDuration] = useState('');
  const [formReason, setFormReason] = useState('');
  const [formRemark, setFormRemark] = useState('');

  const [year, month] = monthKey.split('-').map(Number);

  const monthRecords = useMemo(() => {
    return records
      .filter((r) => r.date.startsWith(monthKey))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [records, monthKey]);

  // 月度統計
  const stats = useMemo(() => {
    const list = monthRecords;
    let attendDays = 0;
    let leaveHours = 0;
    let overtimeHours = 0;
    let lateCount = 0;
    let missingCount = 0;

    // 用 set 按日期去重統計出勤天
    const attendDates = new Set<string>();
    list.forEach((r) => {
      if (r.type === 'attend') attendDates.add(r.date);
      if (r.type === 'leave') leaveHours += r.duration || 0;
      if (r.type === 'overtime') overtimeHours += r.duration || 0;
      if (r.type === 'late') lateCount += 1;
      if (r.type === 'missing') missingCount += 1;
    });
    attendDays = attendDates.size;

    return { attendDays, leaveHours, overtimeHours, lateCount, missingCount };
  }, [monthRecords]);

  const abnormalRecords = useMemo(
    () => monthRecords.filter((r) => r.type === 'missing'),
    [monthRecords],
  );

  const resetForm = () => {
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormType('attend');
    setFormDuration('');
    setFormReason('');
    setFormRemark('');
    setEditing(null);
    setQuickType(null);
  };

  const openQuickAdd = (type: AttendanceType) => {
    resetForm();
    setQuickType(type);
    setFormType(type);
    setFormDate(new Date().toISOString().slice(0, 10));
    setDialogOpen(true);
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (r: IAttendanceRecord) => {
    setEditing(r);
    setFormDate(r.date);
    setFormType(r.type);
    setFormDuration(r.duration?.toString() || '');
    setFormReason(r.reason || '');
    setFormRemark(r.remark || '');
    setDialogOpen(true);
  };

  const handleSave = () => {
    const now = new Date().toISOString();
    if (editing) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                date: formDate,
                type: formType,
                duration: formDuration ? parseFloat(formDuration) : undefined,
                reason: formReason || undefined,
                remark: formRemark || undefined,
              }
            : r,
        ),
      );
      toast.success('已更新');
    } else {
      const newRec: IAttendanceRecord = {
        id: `att_${Date.now()}`,
        date: formDate,
        type: formType,
        duration: formDuration ? parseFloat(formDuration) : undefined,
        reason: formReason || undefined,
        remark: formRemark || undefined,
        createdAt: now,
      };
      setRecords((prev) => [newRec, ...prev]);
      toast.success('已新增');
    }
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setRecords((prev) => prev.filter((r) => r.id !== deleteId));
    setDeleteId(null);
    toast.success('已刪除');
  };

  const prevMonth = () => {
    const d = new Date(year, month - 2);
    setMonthKey(getMonthKey(d));
  };
  const nextMonth = () => {
    const d = new Date(year, month);
    setMonthKey(getMonthKey(d));
  };

  const typeInfo = (t: AttendanceType) => ATTENDANCE_TYPES.find((x) => x.value === t)!;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">出勤管理</h1>
          <p className="text-sm text-muted-foreground mt-1">
            手動輸入 · 本機儲存 · 共 {records.length} 筆紀錄
          </p>
        </div>
        <Button onClick={openAdd} className="gap-1.5">
          <Plus className="size-4" />
          新增紀錄
        </Button>
      </div>

      {/* 異常提醒 */}
      {abnormalRecords.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/[0.03]">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="size-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-medium text-foreground mb-1">
                出勤異常提醒（{abnormalRecords.length}）
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                {abnormalRecords.slice(0, 3).map((r) => (
                  <div key={r.id} className="flex items-center gap-2">
                    <span className="tabular-nums">{r.date}</span>
                    <span className="text-destructive">漏打卡</span>
                    {r.reason && <span className="text-muted-foreground">· {r.reason}</span>}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2 ml-auto"
                      onClick={() => openEdit(r)}
                    >
                      處理
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 當月總覽 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-success/10 flex items-center justify-center">
              <Sun className="size-5 text-success" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">出勤天數</div>
              <div className="text-2xl font-semibold text-foreground tabular-nums">
                {stats.attendDays}
                <span className="text-xs font-normal text-muted-foreground ml-1">天</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-info/10 flex items-center justify-center">
              <Coffee className="size-5 text-info" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">請假時數</div>
              <div className="text-2xl font-semibold text-foreground tabular-nums">
                {stats.leaveHours}
                <span className="text-xs font-normal text-muted-foreground ml-1">小時</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Moon className="size-5 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">加班時數</div>
              <div className="text-2xl font-semibold text-foreground tabular-nums">
                {stats.overtimeHours}
                <span className="text-xs font-normal text-muted-foreground ml-1">小時</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <Clock className="size-5 text-warning" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">遲到次數</div>
              <div className="text-2xl font-semibold text-foreground tabular-nums">
                {stats.lateCount}
                <span className="text-xs font-normal text-muted-foreground ml-1">次</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 快速輸入 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">快速輸入</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-2">
          <Button
            variant="secondary"
            onClick={() => openQuickAdd('leave')}
            className="justify-start h-auto py-3 px-4 gap-2"
          >
            <Coffee className="size-4 text-info" />
            <div className="text-left">
              <div className="text-sm font-medium">記錄請假</div>
              <div className="text-[10px] text-muted-foreground">病假/事假/年假</div>
            </div>
          </Button>
          <Button
            variant="secondary"
            onClick={() => openQuickAdd('overtime')}
            className="justify-start h-auto py-3 px-4 gap-2"
          >
            <Moon className="size-4 text-primary" />
            <div className="text-left">
              <div className="text-sm font-medium">記錄加班</div>
              <div className="text-[10px] text-muted-foreground">工時/補休登記</div>
            </div>
          </Button>
          <Button
            variant="secondary"
            onClick={() => openQuickAdd('missing')}
            className="justify-start h-auto py-3 px-4 gap-2 col-span-2 md:col-span-1"
          >
            <AlertTriangle className="size-4 text-warning" />
            <div className="text-left">
              <div className="text-sm font-medium">記錄補卡</div>
              <div className="text-[10px] text-muted-foreground">漏打卡補登</div>
            </div>
          </Button>
        </CardContent>
      </Card>

      {/* 月度統計表 */}
      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <CalendarClock className="size-4" />
            月度出勤明細
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={prevMonth}>
              ←
            </Button>
            <span className="text-sm font-medium min-w-[100px] text-center tabular-nums">
              {year}年{month}月
            </span>
            <Button variant="secondary" size="sm" onClick={nextMonth}>
              →
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">日期</TableHead>
                  <TableHead className="whitespace-nowrap">類型</TableHead>
                  <TableHead className="whitespace-nowrap">時數(小時)</TableHead>
                  <TableHead className="whitespace-nowrap">原因</TableHead>
                  <TableHead className="whitespace-nowrap">備註</TableHead>
                  <TableHead className="whitespace-nowrap text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthRecords.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-12 text-muted-foreground text-sm"
                    >
                      本月暫無出勤紀錄，點選「新增紀錄」開始輸入
                    </TableCell>
                  </TableRow>
                ) : (
                  monthRecords.map((r, i) => {
                    const Icon = typeIcon[r.type];
                    const color = typeColor[r.type];
                    return (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2, delay: i * 0.02 }}
                        className="group"
                      >
                        <TableCell className="font-medium tabular-nums">
                          {r.date}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center gap-1.5 text-sm ${color}`}>
                            <Icon className="size-3.5" />
                            {typeInfo(r.type).label}
                          </span>
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {r.duration !== undefined ? r.duration : '—'}
                        </TableCell>
                        <TableCell className="max-w-[200px]">
                          <span className="block truncate text-sm">
                            {r.reason || '—'}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-[200px]">
                          <span className="block truncate text-sm text-muted-foreground">
                            {r.remark || '—'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              onClick={() => openEdit(r)}
                            >
                              <Edit2 className="size-3.5 text-muted-foreground" />
                            </Button>
                            <AlertDialog
                              open={deleteId === r.id}
                              onOpenChange={(o) => !o && setDeleteId(null)}
                            >
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-7"
                                  onClick={() => setDeleteId(r.id)}
                                >
                                  <Trash2 className="size-3.5 text-muted-foreground" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>確認刪除？</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={handleDelete}>
                                    刪除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 新增/編輯 Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && setDialogOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? '編輯紀錄' : quickType ? `紀錄${typeInfo(quickType).label}` : '新增出勤紀錄'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>日期</Label>
                <Input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>類型</Label>
                <Select value={formType} onValueChange={(v) => setFormType(v as AttendanceType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ATTENDANCE_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>時數（小時，選填）</Label>
              <Input
                type="number"
                step="0.5"
                min="0"
                value={formDuration}
                onChange={(e) => setFormDuration(e.target.value)}
                placeholder="如：8"
              />
            </div>
            <div className="space-y-2">
              <Label>原因（選填）</Label>
              <Input
                value={formReason}
                onChange={(e) => setFormReason(e.target.value)}
                placeholder="如：感冒發燒"
              />
            </div>
            <div className="space-y-2">
              <Label>備註（選填）</Label>
              <Textarea
                value={formRemark}
                onChange={(e) => setFormRemark(e.target.value)}
                placeholder="其他說明..."
                className="min-h-[60px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>{editing ? '儲存' : '新增'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
