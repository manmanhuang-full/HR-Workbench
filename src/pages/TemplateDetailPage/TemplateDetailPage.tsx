import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Download,
  Star,
  Clock,
  Sparkles,
  History,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  TEMPLATE_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  initTemplateList,
  initTemplateHistory,
} from '@/data/template';
import type { ITemplate, ITemplateHistory } from '@/data/template';

export default function TemplateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [templates, setTemplates] = useLocalStorage<ITemplate[]>(
    TEMPLATE_STORAGE_KEY,
    initTemplateList,
  );
  const [history, setHistory] = useLocalStorage<ITemplateHistory[]>(
    HISTORY_STORAGE_KEY,
    initTemplateHistory,
  );

  const template = templates.find((t) => t.id === id);
  const [values, setValues] = useState<Record<string, string>>({});

  // 初始化變數表單
  useEffect(() => {
    if (template) {
      const initial: Record<string, string> = {};
      template.variables.forEach((v) => {
        initial[v] = '';
      });
      setValues(initial);
    }
  }, [template?.id]);

  const generatedContent = useMemo(() => {
    if (!template) return '';
    return template.content.replace(/\{\{([^}]+)\}\}/g, (_, name) => {
      const key = name.trim();
      return values[key] || '';
    });
  }, [template, values]);

  const filledCount = useMemo(
    () => Object.values(values).filter((v) => v.trim()).length,
    [values],
  );

  const handleChange = (name: string, val: string) => {
    setValues((prev) => ({ ...prev, [name]: val }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent);
      toast.success('已複製到剪貼簿');
      saveHistory();
    } catch {
      toast.error('複製失敗');
    }
  };

  const handleExport = () => {
    const blob = new Blob([generatedContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template?.title || '範本'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('已匯出');
    saveHistory();
  };

  const saveHistory = () => {
    if (!template) return;
    const record: ITemplateHistory = {
      id: `hist_${Date.now()}`,
      templateId: template.id,
      variables: { ...values },
      generatedContent,
      generatedAt: new Date().toISOString(),
    };
    setHistory((prev) => [record, ...prev].slice(0, 50));
  };

  const toggleFavorite = () => {
    if (!template) return;
    setTemplates((prev) =>
      prev.map((t) => (t.id === template.id ? { ...t, isFavorite: !t.isFavorite } : t)),
    );
  };

  const templateHistory = useMemo(
    () => history.filter((h) => h.templateId === id),
    [history, id],
  );

  const restoreHistory = (h: ITemplateHistory) => {
    setValues({ ...h.variables });
    toast.success('已復原歷史填寫');
  };

  const deleteHistory = (hid: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== hid));
  };

  if (!template) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-lg font-medium text-foreground mb-2">範本不存在</div>
        <Button variant="secondary" onClick={() => navigate('/template')}>
          <ArrowLeft className="size-4 mr-2" /> 返回範本列表
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 頂部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/template')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-foreground">{template.title}</h1>
              <button onClick={toggleFavorite}>
                <Star
                  className={`size-5 ${
                    template.isFavorite
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-muted-foreground/40 hover:text-amber-500'
                  } transition-colors`}
                />
              </button>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">{template.category}</Badge>
              <span className="text-xs text-muted-foreground">
                {template.variables.length} 個變數
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleCopy} className="gap-1.5">
            <Copy className="size-4" />
            複製
          </Button>
          <Button onClick={handleExport} className="gap-1.5">
            <Download className="size-4" />
            匯出
          </Button>
        </div>
      </div>

      {/* 左右分欄：表單 + 預覽 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* 左側：變數表單 */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                變數填寫
                <Badge variant="secondary" className="ml-auto text-[10px]">
                  {filledCount}/{template.variables.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {template.variables.length === 0 ? (
                <div className="text-sm text-muted-foreground py-6 text-center">
                  此範本不含變數，可直接預覽和使用
                </div>
              ) : (
                template.variables.map((v) => (
                  <div key={v} className="space-y-1.5">
                    <Label className="text-xs font-medium text-foreground/80">
                      {v}
                    </Label>
                    <Input
                      value={values[v] || ''}
                      onChange={(e) => handleChange(v, e.target.value)}
                      placeholder={`請輸入${v}`}
                      className="h-9 text-sm"
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* 歷史紀錄 */}
          {templateHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <History className="size-4" />
                  填寫紀錄
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="history">
                    <AccordionTrigger className="px-4 py-2 hover:no-underline text-xs text-muted-foreground">
                      {templateHistory.length} 筆紀錄
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-3 space-y-2">
                      {templateHistory.slice(0, 10).map((h) => (
                        <div
                          key={h.id}
                          className="flex items-center justify-between p-2 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors group"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                              <Clock className="size-3" />
                              {new Date(h.generatedAt).toLocaleString('zh-TW')}
                            </div>
                            <div className="text-xs text-foreground/80 truncate mt-0.5">
                              {Object.entries(h.variables)
                                .slice(0, 3)
                                .map(([k, v]) => `${k}=${v || '空'}`)
                                .join(' · ')}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 ml-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs opacity-0 group-hover:opacity-100"
                              onClick={() => restoreHistory(h)}
                            >
                              復原
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 opacity-0 group-hover:opacity-100"
                              onClick={() => deleteHistory(h.id)}
                            >
                              <Trash2 className="size-3.5 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 右側：預覽 */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader className="pb-2 flex flex-row items-center justify-between border-b">
              <CardTitle className="text-sm font-medium">預覽</CardTitle>
              <div className="text-[11px] text-muted-foreground">
                共 {generatedContent.length} 字
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <motion.div
                key={generatedContent}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="whitespace-pre-line text-sm leading-relaxed text-foreground/90 font-[inherit]"
                style={{ minHeight: '400px' }}
              >
                {template.content.split(/(\{\{[^}]+\}\})/).map((part, idx) => {
                  const isVar = /^\{\{[^}]+\}\}$/.test(part);
                  if (isVar) {
                    const varName = part.slice(2, -2).trim();
                    const val = values[varName];
                    return val ? (
                      <span key={idx} className="text-primary font-medium">
                        {val}
                      </span>
                    ) : (
                      <span
                        key={idx}
                        className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-amber-100/60 text-amber-700 text-xs border border-amber-200/60"
                      >
                        {varName}
                      </span>
                    );
                  }
                  return <span key={idx}>{part}</span>;
                })}
              </motion.div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
