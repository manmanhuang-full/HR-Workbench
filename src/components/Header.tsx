import { SidebarTrigger } from '@/components/ui/sidebar';
import GlobalSearch from './GlobalSearch';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border/60 bg-background/80 backdrop-blur-md flex items-center gap-3 px-4 md:px-6">
      <SidebarTrigger className="md:hidden -ml-2" />
      <div className="font-semibold text-sm text-foreground/90 md:hidden">
        HR 工作台
      </div>
      <div className="flex-1 flex justify-center md:justify-start">
        <GlobalSearch />
      </div>
    </header>
  );
}
