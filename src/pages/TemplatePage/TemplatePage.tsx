import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Star, Search, Edit2, Trash2, FileText, Sparkles } from 'lucide-react';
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
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  TEMPLATE_STORAGE_KEY,
  initTemplateList,
  TEMPLATE_CATEGORIES,
  extractVariables,
} from '@/data/template';
import type { ITemplate } from '@/data/template';

export default function TemplatePage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useLocalStorage<ITemplate[]>(
    TEMPLATE_STORAGE_KEY,
    initTemplateList,
  );
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ITemplate | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 表單
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState(TEMPLATE_CATEGORIES[0]);
  const [formContent, setFormContent] = useState('');

  const filtered = useMemo(() => {
    let list = templates;
    if (category !== 'all') list = list.filter((t) => t.category === category);
    if (onlyFav) list = list.filter((t) => t.isFavorite);
    if (keyword.trim()) {
      const kw = keyword.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(kw) || t.content.toLowerCase().includes(kw),
      );
    }
    return list;
  }, [templates, category, keyword, onlyFav]);

  const resetForm = () => {
    setFormTitle('');
    setFormCategory(TEMPLATE_CATEGORIES[0]);
    setFormContent('');
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (t: ITemplate) => {
    setEditing(t);
    setFormTitle(t.title);
    setFormCategory(t.category);
    setFormContent(t.content);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!formTitle.trim()) {
      toast.error('請輸入範本名稱');
      return;
    }
    if (!formContent.trim()) {
      toast.error('請輸入範本內容');
      return;
    }
    const vars = extractVariables(formContent);
    const now = new Date().toISOString();
    if (editing) {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === editing.id
            ? {
                ...t,
                title: formTitle.trim(),
                category: formCategory,
                content: formContent,
                variables: vars,
                updatedAt: now,
              }
            : t,
        ),
      );
      toast.success('已更新');
    } else {
      const newT: ITemplate = {
        id: `tpl_${Date.now()}`,
        title: formTitle.trim(),
        category: formCategory,
        content: formContent,
        variables: vars,
        isFavorite: false,
        createdAt: now,
        updatedAt: now,
      };
      setTemplates((prev) => [newT, ...prev]);
      toast.success('已建立');
    }
    setDialogOpen(false);
    resetForm();
  };

  const toggleFavorite = (id: string) => {
    setTemplates((prev) => prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t)));
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setTemplates((prev) => prev.filter((t) => t.id !== deleteId));
    setDeleteId(null);
    toast.success('已刪除');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">罐頭範本</h1>
          <p className="text-sm text-muted-foreground mt-1">
            常用 HR 範本 · 共 {templates.length} 個
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" />
          新增範本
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
                placeholder="搜尋範本名稱或內容..."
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
              {TEMPLATE_CATEGORIES.map((c) => (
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
              收藏
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 範本卡片網格 */}
      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center mb-3">
              <FileText className="size-6 text-muted-foreground" />
            </div>
            <div className="text-sm font-medium text-foreground mb-1">暫無範本</div>
            <div className="text-xs text-muted-foreground mb-4">
              點選「新增範本」新增第一個範本
            </div>
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-3.5 mr-1" /> 新增範本
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl, i) => (
            <motion.div
              key={tpl.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              whileHover={{ y: -2 }}
            >
              <Card className="h-full hover:shadow-md transition-shadow overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle
                      className="text-base font-medium cursor-pointer hover:text-primary transition-colors"
                      onClick={() => navigate(`/template/${tpl.id}`)}
                    >
                      {tpl.title}
                    </CardTitle>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(tpl.id);
                      }}
                      className="shrink-0"
                    >
                      <Star
                        className={`size-4 ${
                          tpl.isFavorite
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-muted-foreground/40 hover:text-amber-500'
                        } transition-colors`}
                      />
                    </button>
                  </div>
                  <Badge variant="outline" className="text-[10px] h-4 px-1.5 w-fit">
                    {tpl.category}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div
                    className="text-sm text-muted-foreground line-clamp-3 leading-relaxed cursor-pointer"
                    onClick={() => navigate(`/template/${tpl.id}`)}
                  >
                    {tpl.content.replace(/\{\{[^}]+\}\}/g, (m) => `【${m.slice(2, -2)}】`)}
                  </div>
                  {tpl.variables.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tpl.variables.slice(0, 4).map((v, idx) => (
                        <Badge
                          key={idx}
                          variant="secondary"
                          className="text-[10px] h-4 px-1.5 font-normal"
                        >
                          {v}
                        </Badge>
                      ))}
                      {tpl.variables.length > 4 && (
                        <span className="text-[10px] text-muted-foreground self-center">
                          +{tpl.variables.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <Button
                      size="sm"
                      className="text-xs gap-1"
                      onClick={() => navigate(`/template/${tpl.id}`)}
                    >
                      <Sparkles className="size-3.5" />
                      使用範本
                    </Button>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={() => openEdit(tpl)}
                      >
                        <Edit2 className="size-3.5 text-muted-foreground" />
                      </Button>
                      <AlertDialog
                        open={deleteId === tpl.id}
                        onOpenChange={(o) => !o && setDeleteId(null)}
                      >
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => setDeleteId(tpl.id)}
                          >
                            <Trash2 className="size-3.5 text-muted-foreground" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>確認刪除？</AlertDialogTitle>
                            <AlertDialogDescription>
                              「{tpl.title}」將被永久刪除。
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
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* 新增/編輯 Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && setDialogOpen(false)}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? '編輯範本' : '新增範本'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>範本名稱</Label>
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="如：到職歡迎信"
                />
              </div>
              <div className="space-y-2">
                <Label>分類</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEMPLATE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>範本內容</Label>
                <span className="text-[11px] text-muted-foreground">
                  使用 <code className="text-primary">{'{{變數名}}'}</code> 標記變數
                </span>
              </div>
              <Textarea
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder="在此輸入範本內容，變數用 {{變數名}} 表示..."
                className="min-h-[240px] font-mono text-sm leading-relaxed"
              />
            </div>
            {extractVariables(formContent).length > 0 && (
              <div className="p-3 bg-muted/40 rounded-lg">
                <div className="text-xs font-medium text-foreground/80 mb-2">
                  識別到變數（{extractVariables(formContent).length} 個）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {extractVariables(formContent).map((v, i) => (
                    <Badge key={i} variant="secondary" className="text-[11px]">
                      {v}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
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
