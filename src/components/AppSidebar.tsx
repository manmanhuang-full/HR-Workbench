import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BellRing,
  ClipboardCheck,
  UserRoundCheck,
  FileCheck2,
  CalendarDays,
  UsersRound,
  PackagePlus,
  Network,
  ClipboardList,
  ShieldCheck,
  GitBranch,
  HelpCircle,
  CheckSquare,
  Calendar,
  FileText,
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: '今日總覽', icon: LayoutDashboard },
  { path: '/reminders', label: '提醒中心', icon: BellRing },
  { path: '/checklists', label: '檢查清單', icon: ClipboardCheck },
  { path: '/employees', label: '人員追蹤', icon: UserRoundCheck },
  { path: '/documents', label: '文件收齊', icon: FileCheck2 },
  { path: '/hr-calendar', label: 'HR 行事曆', icon: CalendarDays },
  { path: '/recruiting', label: '招募追蹤', icon: UsersRound },
  { path: '/scenario-packs', label: '情境包', icon: PackagePlus },
  { path: '/relations', label: '關聯地圖', icon: Network },
  { path: '/weekly-review', label: '週回顧', icon: ClipboardList },
  { path: '/approval-watch', label: '簽核提醒', icon: ShieldCheck },
  { path: '/sop', label: '工作流程', icon: GitBranch },
  { path: '/qa', label: '工作 QA', icon: HelpCircle },
  { path: '/todo', label: '待辦事項', icon: CheckSquare },
  { path: '/attendance', label: '出勤管理', icon: Calendar },
  { path: '/template', label: '罐頭範本', icon: FileText },
];

export default function AppSidebar() {
  const { pathname } = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-border/60">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3 group-data-[state=collapsed]:px-0 group-data-[state=collapsed]:justify-center">
          <div className="size-8 shrink-0 rounded-md bg-primary/90 text-primary-foreground flex items-center justify-center text-sm font-semibold tracking-tight">
            HR
          </div>
          <div className="flex-1 min-w-0 group-data-[state=collapsed]:hidden">
            <div className="text-sm font-semibold truncate text-sidebar-foreground">
              HR 工作台
            </div>
            <div className="text-xs text-sidebar-foreground/60 truncate">
              個人效率工具
            </div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="p-2">
          <SidebarMenu>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/'
                  ? pathname === '/'
                  : pathname === item.path || pathname.startsWith(`${item.path}/`);
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.label} isActive={isActive}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className="flex items-center gap-2.5"
                    >
                      <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                      <span className="group-data-[state=collapsed]:hidden text-[13px]">
                        {item.label}
                      </span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="px-3 py-3 group-data-[state=collapsed]:px-2 group-data-[state=collapsed]:justify-center">
          <div className="text-[11px] text-sidebar-foreground/50 group-data-[state=collapsed]:hidden">
            本機儲存 · 資料安全
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
