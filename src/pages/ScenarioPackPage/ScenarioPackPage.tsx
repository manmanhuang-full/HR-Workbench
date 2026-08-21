import { Link } from 'react-router-dom';
import { PackagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SCENARIO_PACK_STORAGE_KEY, initScenarioPacks } from '@/data/scenarioPack';
import type { IScenarioPack } from '@/data/scenarioPack';
import { TEMPLATE_STORAGE_KEY, initTemplateList } from '@/data/template';
import type { ITemplate } from '@/data/template';

export default function ScenarioPackPage() {
  const [packs] = useLocalStorage<IScenarioPack[]>(SCENARIO_PACK_STORAGE_KEY, initScenarioPacks);
  const [templates] = useLocalStorage<ITemplate[]>(TEMPLATE_STORAGE_KEY, initTemplateList);

  return (
    <div className="mx-auto max-w-[1120px] space-y-6">
      <div>
        <h1 className="text-xl font-semibold">情境包模板</h1>
        <p className="mt-1 text-sm text-muted-foreground">把常用範本與檢查項目按 HR 情境打包，少一點翻找，多一點準備。</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {packs.map((pack) => {
          const packTemplates = pack.templateIds.map((id) => templates.find((template) => template.id === id)).filter(Boolean) as ITemplate[];
          return (
            <Card key={pack.id}>
              <CardHeader>
                <CardTitle className="flex items-start justify-between gap-3 text-base">
                  <span>{pack.title}</span>
                  <Badge variant="secondary">{pack.category}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pack.description && <p className="text-sm text-muted-foreground">{pack.description}</p>}
                <div>
                  <div className="mb-2 text-xs text-muted-foreground">包含範本</div>
                  <div className="flex flex-wrap gap-2">
                    {packTemplates.map((template) => (
                      <Button key={template.id} variant="outline" size="sm" asChild>
                        <Link to={`/template/${template.id}`}>{template.title}</Link>
                      </Button>
                    ))}
                    {packTemplates.length === 0 && <Badge variant="outline">尚未連結範本</Badge>}
                  </div>
                </div>
                <div>
                  <div className="mb-2 text-xs text-muted-foreground">執行檢查</div>
                  <div className="space-y-2">
                    {pack.checklistTitles.map((title, index) => (
                      <div key={title} className="rounded-md border border-border/70 px-3 py-2 text-sm">{index + 1}. {title}</div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <PackagePlus className="mb-3 size-8 text-muted-foreground" />
          <div className="text-sm font-medium">下一步可加上自訂情境包</div>
          <div className="mt-1 text-xs text-muted-foreground">目前先提供預設包，避免你還沒整理前就空白。</div>
        </CardContent>
      </Card>
    </div>
  );
}
