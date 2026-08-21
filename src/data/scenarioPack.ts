import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

export interface IScenarioPack {
  id: string;
  title: string;
  category: string;
  description?: string;
  templateIds: string[];
  checklistTitles: string[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = '__hr_workbench_scenarioPacks';

export function initScenarioPacks(): IScenarioPack[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IScenarioPack[];
  } catch {
    /* ignore */
  }
  return [
    {
      id: 'pack_onboarding',
      title: '新人到職包',
      category: '到職',
      description: '到職通知、資料提醒、主管提醒與文件檢查。',
      templateIds: ['t1', 'drive_newcomer_info_reminder'],
      checklistTitles: ['確認報到日期', '收齊報到資料', '通知主管與行政', '確認帳號與設備'],
      createdAt: '2026-08-20T00:00:00.000Z',
      updatedAt: '2026-08-20T00:00:00.000Z',
    },
    {
      id: 'pack_recruiting',
      title: '面試邀約包',
      category: '招募',
      description: '面試邀請、現場準備、面試後追蹤。',
      templateIds: ['t4', 'drive_offer_email'],
      checklistTitles: ['確認面試官時間', '發送面試邀請', '準備履歷與評估表', '面試後追蹤回覆'],
      createdAt: '2026-08-20T00:00:00.000Z',
      updatedAt: '2026-08-20T00:00:00.000Z',
    },
  ];
}

export { STORAGE_KEY as SCENARIO_PACK_STORAGE_KEY };
