import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, FileText, HelpCircle, CheckSquare, GitBranch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { initSopList, SOP_STORAGE_KEY } from '@/data/sop-init';
import { initQaList, QA_STORAGE_KEY } from '@/data/qa';
import { initTodoList, TODO_STORAGE_KEY } from '@/data/todo';
import { initTemplateList, TEMPLATE_STORAGE_KEY } from '@/data/template';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

interface SearchResult {
  type: 'sop' | 'qa' | 'todo' | 'template';
  id: string;
  title: string;
  snippet: string;
}

const TYPE_META: Record<
  SearchResult['type'],
  { label: string; icon: typeof Search; path: string }
> = {
  sop: { label: '流程', icon: GitBranch, path: '/sop' },
  qa: { label: 'QA', icon: HelpCircle, path: '/qa' },
  todo: { label: '待辦', icon: CheckSquare, path: '/todo' },
  template: { label: '範本', icon: FileText, path: '/template' },
};

export default function GlobalSearch() {
  const [keyword, setKeyword] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [parent] = useAutoAnimate({ duration: 200 });

  // 監聽鍵盤快速鍵 Ctrl/Cmd + K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 防抖搜尋
  useEffect(() => {
    const kw = keyword.trim();
    if (!kw) {
      setResults([]);
      setOpen(false);
      return;
    }
    const timer = setTimeout(() => {
      const sops = JSON.parse(
        scopedStorage.getItem(SOP_STORAGE_KEY) || JSON.stringify(initSopList()),
      ) as Array<{ id: string; title: string; steps: Array<{ title: string }> }>;
      const qas = JSON.parse(
        scopedStorage.getItem(QA_STORAGE_KEY) || JSON.stringify(initQaList()),
      ) as Array<{ id: string; title: string; answer: string }>;
      const todos = JSON.parse(
        scopedStorage.getItem(TODO_STORAGE_KEY) || JSON.stringify(initTodoList()),
      ) as Array<{ id: string; title: string; employeeName?: string }>;
      const templates = JSON.parse(
        scopedStorage.getItem(TEMPLATE_STORAGE_KEY) || JSON.stringify(initTemplateList()),
      ) as Array<{ id: string; title: string; content: string }>;

      const kwLower = kw.toLowerCase();
      const all: SearchResult[] = [];

      sops.forEach((s) => {
        if (s.title.toLowerCase().includes(kwLower)) {
          all.push({
            type: 'sop',
            id: s.id,
            title: s.title,
            snippet: `${s.steps.length} 個步驟`,
          });
        }
      });
      qas.forEach((q) => {
        if (
          q.title.toLowerCase().includes(kwLower) ||
          q.answer.toLowerCase().includes(kwLower)
        ) {
          all.push({
            type: 'qa',
            id: q.id,
            title: q.title,
            snippet: q.answer.slice(0, 40).replace(/\n/g, ' '),
          });
        }
      });
      todos.forEach((t) => {
        if (t.title.toLowerCase().includes(kwLower)) {
          all.push({
            type: 'todo',
            id: t.id,
            title: t.title,
            snippet: t.employeeName ? `關聯員工：${t.employeeName}` : '待辦任務',
          });
        }
      });
      templates.forEach((t) => {
        if (
          t.title.toLowerCase().includes(kwLower) ||
          t.content.toLowerCase().includes(kwLower)
        ) {
          all.push({
            type: 'template',
            id: t.id,
            title: t.title,
            snippet: t.content.slice(0, 40).replace(/\n/g, ' '),
          });
        }
      });

      setResults(all.slice(0, 20));
      setOpen(true);
    }, 200);
    return () => clearTimeout(timer);
  }, [keyword]);

  const groups = useMemo(() => {
    const map = new Map<SearchResult['type'], SearchResult[]>();
    results.forEach((r) => {
      const list = map.get(r.type) || [];
      list.push(r);
      map.set(r.type, list);
    });
    return map;
  }, [results]);

  const handleSelect = (r: SearchResult) => {
    const meta = TYPE_META[r.type];
    navigate(`${meta.path}/${r.id}`);
    setKeyword('');
    setOpen(false);
  };

  return (
    <div className="relative w-full max-w-xl" ref={parent}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onFocus={() => keyword.trim() && setOpen(true)}
          placeholder="搜尋流程、QA、待辦、範本… (⌘K)"
          className="w-full h-9 pl-9 pr-16 rounded-lg bg-muted/60 border border-border/60 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:bg-background transition-colors"
        />
        {keyword && (
          <button
            type="button"
            onClick={() => {
              setKeyword('');
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 size-6 flex items-center justify-center rounded-full hover:bg-border/40 text-muted-foreground"
            aria-label="清除"
          >
            <X className="size-3.5" />
          </button>
        )}
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground/70 font-mono pointer-events-none">
          ⌘K
        </kbd>
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-border/60 bg-card shadow-lg z-50 overflow-hidden max-h-[70vh] overflow-y-auto">
          {(['sop', 'qa', 'todo', 'template'] as const).map((type) => {
            const list = groups.get(type);
            if (!list || list.length === 0) return null;
            const meta = TYPE_META[type];
            const Icon = meta.icon;
            return (
              <div key={type} className="border-b border-border/40 last:border-b-0">
                <div className="px-3 py-1.5 text-[11px] font-medium text-muted-foreground/80 uppercase tracking-wider bg-muted/30 flex items-center gap-1.5">
                  <Icon className="size-3" />
                  {meta.label}
                </div>
                {list.map((r) => (
                  <button
                    key={`${r.type}-${r.id}`}
                    onClick={() => handleSelect(r)}
                    className="w-full px-3 py-2 text-left hover:bg-accent/50 transition-colors flex items-start gap-2 group"
                  >
                    <div className="text-sm font-medium text-foreground truncate flex-1">
                      {r.title}
                    </div>
                    <div className="text-xs text-muted-foreground/70 truncate max-w-[40%] text-right">
                      {r.snippet}
                    </div>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {open && keyword.trim() && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-border/60 bg-card shadow-lg z-50 p-6 text-center">
          <div className="text-sm text-muted-foreground">找不到相關內容</div>
        </div>
      )}
    </div>
  );
}
