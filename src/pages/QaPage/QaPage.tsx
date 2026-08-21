import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Star, Search, Edit2, Trash2, ChevronDown, ExternalLink, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Switch } from '@/components/ui/switch';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { QA_STORAGE_KEY, initQaList, QA_CATEGORIES } from '@/data/qa';
import type { IQa } from '@/data/qa';
import { TEMPLATE_STORAGE_KEY, initTemplateList } from '@/data/template';
import type { ITemplate } from '@/data/template';

export default function QaPage() {
  const navigate = useNavigate();
  const [qas, setQas] = useLocalStorage<IQa[]>(QA_STORAGE_KEY, initQaList);
  const [templates] = useLocalStorage<ITemplate[]>(TEMPLATE_STORAGE_KEY, initTemplateList);
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IQa | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 表單
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState(QA_CATEGORIES[0]);
  const [formAnswer, setFormAnswer] = useState('');
  const [formPolicy, setFormPolicy] = useState('');
  const [formTemplateId, setFormTemplateId] = useState('');
  const [formIsHot, setFormIsHot] = useState(false);

  const filtered = useMemo(() => {
    let list = qas;
    if (category !== 'all') list = list.filter((q) => q.category === category);
    if (onlyFav) list = list.filter((q) => q.isFavorite);
    if (keyword.trim()) {
      const kw = keyword.toLowerCase();
      list = list.filter(
        (q) => q.title.toLowerCase().includes(kw) || q.answer.toLowerCase().includes(kw),
      );
    }
    // 熱門置頂
    return [...list].sort((a, b) => {
      if (a.isHot && !b.isHot) return -1;
      if (!a.isHot && b.isHot) return 1;
      return 0;
    });
  }, [qas, category, keyword, onlyFav]);

  const resetForm = () => {
    setFormTitle('');
    setFormCategory(QA_CATEGORIES[0]);
    setFormAnswer('');
    setFormPolicy('');
    setFormTemplateId('');
    setFormIsHot(false);
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (qa: IQa) => {
    setEditing(qa);
    setFormTitle(qa.title);
    setFormCategory(qa.category);
    setFormAnswer(qa.answer);
    setFormPolicy(qa.policyRef);
    setFormTemplateId(qa.relatedTemplateId || '');
    setFormIsHot(qa.isHot);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!formTitle.trim()) {
      toast.error('請輸入問題');
      return;
    }
    const now = new Date().toISOString();
    if (editing) {
      setQas((prev) =>
        prev.map((q) =>
          q.id === editing.id
            ? {
                ...q,
                title: formTitle.trim(),
                category: formCategory,
                answer: formAnswer,
                policyRef: formPolicy,
                relatedTemplateId: formTemplateId || undefined,
                isHot: formIsHot,
                updatedAt: now,
              }
            : q,
        ),
      );
      toast.success('已更新');
    } else {
      const newQa: IQa = {
        id: `qa_${Date.now()}`,
        title: formTitle.trim(),
        category: formCategory,
        answer: formAnswer,
        policyRef: formPolicy,
        relatedTemplateId: formTemplateId || undefined,
        isFavorite: false,
        isHot: formIsHot,
        updatedAt: now,
      };
      setQas((prev) => [newQa, ...prev]);
      toast.success('已建立');
    }
    setDialogOpen(false);
    resetForm();
  };

  const toggleFavorite = (id: string) => {
    setQas((prev) =>
      prev.map((q) => (q.id === id ? { ...q, isFavorite: !q.isFavorite } : q)),
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setQas((prev) => prev.filter((q) => q.id !== deleteId));
    setDeleteId(null);
    toast.success('已刪除');
  };

  const relatedTemplate = (id?: string) => templates.find((t) => t.id === id);

  const renderPolicyRef = (policyRef: string) => {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const parts = policyRef.split(urlPattern);

    return parts.map((part, index) => {
      if (!part.startsWith('http://') && !part.startsWith('https://')) return part;

      return (
        <a
          key={`${part}-${index}`}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline-offset-2 hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">工作 QA</h1>
          <p className="text-sm text-muted-foreground mt-1">
            HR 知識庫 · 共 {qas.length} 筆
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" />
          新增問題
        </Button>
      </div>

      {/* 篩選 + 搜尋 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜尋問題或答案..."
                className="pl-9"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={category === 'all' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => setCategory('all')}
              >
                全部
              </Button>
              {QA_CATEGORIES.map((c) => (
                <Button
                  key={c}
                  variant={category === c ? 'default' : 'secondary'}
                  size="sm"
                  onClick={() => setCategory(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
            <Button
              variant={onlyFav ? 'default' : 'secondary'}
              size="sm"
              onClick={() => setOnlyFav(!onlyFav)}
              className="gap-1.5"
            >
              <Star className={`size-4 ${onlyFav ? 'fill-current' : ''}`} />
              收藏夾
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* QA 列表 */}
      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center mb-3">
              <HelpCircle className="size-6 text-muted-foreground" />
            </div>
            <div className="text-sm font-medium text-foreground mb-1">暫無問題</div>
            <div className="text-xs text-muted-foreground mb-4">
              點選「新增問題」新增第一筆 QA
            </div>
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-3.5 mr-1" /> 新增問題
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((qa, i) => (
            <motion.div
              key={qa.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
            >
              <Card className="overflow-hidden">
                <button
                  onClick={() => setExpandedId(expandedId === qa.id ? null : qa.id)}
                  className="w-full text-left"
                >
                  <CardContent className="p-4 flex items-start gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(qa.id);
                      }}
                      className="mt-0.5 shrink-0"
                    >
                      <Star
                        className={`size-4 ${
                          qa.isFavorite
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-muted-foreground/50 hover:text-amber-500'
                        } transition-colors`}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground text-sm">
                          {qa.title}
                        </span>
                        {qa.isHot && (
                          <Badge className="text-[10px] h-4 px-1.5 bg-destructive/10 text-destructive border-destructive/20">
                            熱門
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                          {qa.category}
                        </Badge>
                      </div>
                      <AnimatePresence>
                        {expandedId === qa.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 space-y-3">
                              <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                                {qa.answer}
                              </div>
                              {qa.policyRef && (
                                <div className="text-xs text-muted-foreground/80">
                                  <span className="font-medium text-foreground/70">
                                    政策依據：
                                  </span>
                                  {renderPolicyRef(qa.policyRef)}
                                </div>
                              )}
                              {qa.relatedTemplateId && relatedTemplate(qa.relatedTemplateId) && (
                                <div className="text-xs">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(
                                        `/template/${qa.relatedTemplateId}`,
                                      );
                                    }}
                                    className="text-primary hover:underline inline-flex items-center gap-1"
                                  >
                                    <ExternalLink className="size-3" />
                                    關聯範本：
                                    {relatedTemplate(qa.relatedTemplateId)?.title}
                                  </button>
                                </div>
                              )}
                              <div className="text-[11px] text-muted-foreground/60">
                                最後更新：
                                {new Date(qa.updatedAt).toLocaleDateString('zh-TW')}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(qa);
                        }}
                      >
                        <Edit2 className="size-3.5 text-muted-foreground" />
                      </Button>
                      <AlertDialog
                        open={deleteId === qa.id}
                        onOpenChange={(o) => !o && setDeleteId(null)}
                      >
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => setDeleteId(qa.id)}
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
                      <ChevronDown
                        className={`size-4 text-muted-foreground transition-transform ${
                          expandedId === qa.id ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </CardContent>
                </button>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* 新增/編輯 Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && setDialogOpen(false)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? '編輯問題' : '新增問題'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>問題標題</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="如：員工年假有多少天？"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>分類</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {QA_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>關聯範本（選填）</Label>
                <Select value={formTemplateId} onValueChange={setFormTemplateId}>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇範本" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">無</SelectItem>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>標準答案</Label>
              <Textarea
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                placeholder="詳細解答..."
                className="min-h-[120px]"
              />
            </div>
            <div className="space-y-2">
              <Label>相關政策/制度引用</Label>
              <Textarea
                value={formPolicy}
                onChange={(e) => setFormPolicy(e.target.value)}
                placeholder="引用的政策法規或公司制度"
                className="min-h-[60px]"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>設為熱門</Label>
                <p className="text-xs text-muted-foreground">熱門問題將置頂顯示</p>
              </div>
              <Switch checked={formIsHot} onCheckedChange={setFormIsHot} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>{editing ? '儲存' : '建立'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
