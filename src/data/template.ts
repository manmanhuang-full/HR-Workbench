import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

// EXPORTS: ITemplate, ITemplateHistory, TEMPLATE_CATEGORIES, MOCK_TEMPLATES, initTemplateList, initTemplateHistory
export interface ITemplate {
  id: string;
  title: string;
  category: string;
  content: string;
  variables: string[];
  isFavorite: boolean;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITemplateHistory {
  id: string;
  templateId: string;
  variables: Record<string, string>;
  generatedContent: string;
  generatedAt: string;
}

export const TEMPLATE_CATEGORIES = [
  '通知公告類',
  '函件文書類',
  '面試溝通話術類',
  '制度檔案類',
  '會議訓練類',
];

function extractVariables(content: string): string[] {
  const matches = content.match(/\{\{([^}]+)\}\}/g);
  if (!matches) return [];
  const set = new Set<string>();
  matches.forEach((m) => set.add(m.slice(2, -2).trim()));
  return Array.from(set);
}

export const MOCK_TEMPLATES: ITemplate[] = [
  {
    id: 't1',
    title: '到職歡迎信',
    category: '函件文書類',
    content: `親愛的{{員工姓名}}：

您好！

我們非常高興地歡迎您加入{{公司名稱}}，擔任{{部門}}的{{職缺}}一職。您的到職日期為{{到職日期}}。

為協助您順利到職，請您報到時攜帶以下資料：
1. 身分證正本及影本
2. 最高學歷、學位證書正本及影本
3. 離職證明正本
4. 一寸免冠照片{{照片數量}}張
5. 銀行帳戶影本（用於薪資發放）

報到地點：{{報到地點}}
報到時間：{{報到時間}}

如有任何疑問，請隨時與我們聯絡。

期待您的加入！

敬祝 順心

{{公司名稱}} 人力資源部
{{日期}}`,
    variables: [],
    isFavorite: true,
    source: 'mock',
    createdAt: '2024-01-15T10:00:00.000Z',
    updatedAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: 't2',
    title: '離職證明',
    category: '函件文書類',
    content: `離職證明

茲證明{{員工姓名}}（身分證號：{{身分證號}}），於{{到職日期}}至{{離職日期}}在我公司{{部門}}擔任{{職缺}}職務。

該員工在職期間工作表現良好，已辦理完畢所有離職手續，與公司無任何勞動爭議。

特此證明。

{{公司名稱}}（蓋章）
{{日期}}`,
    variables: [],
    isFavorite: true,
    source: 'mock',
    createdAt: '2024-01-16T10:00:00.000Z',
    updatedAt: '2024-01-16T10:00:00.000Z',
  },
  {
    id: 't3',
    title: '在職證明',
    category: '函件文書類',
    content: `在職證明

茲證明{{員工姓名}}（身分證號：{{身分證號}}），自{{到職日期}}起在我公司{{部門}}擔任{{職缺}}職務，目前在職。

月收入約為新台幣 {{月收入}} 元。

本證明僅用於{{用途}}，不作其他用途。

特此證明。

{{公司名稱}}（蓋章）
{{日期}}`,
    variables: [],
    isFavorite: false,
    source: 'mock',
    createdAt: '2024-01-17T10:00:00.000Z',
    updatedAt: '2024-01-17T10:00:00.000Z',
  },
  {
    id: 't4',
    title: '面試邀請郵件',
    category: '面試溝通話術類',
    content: `主旨：{{公司名稱}}面試邀請 - {{職缺}}

{{應徵者姓名}} 您好：

感謝您對{{公司名稱}}{{職缺}}職缺的關注。我們認真閱讀了您的履歷，認為您的經歷與我們的職缺需求相當符合，誠摯邀請您參加面試。

【面試資訊】
職缺：{{職缺}}
時間：{{面試日期}} {{面試時間}}
形式：{{面試形式}}
地點：{{面試地點}}
面試官：{{面試官姓名}}

【面試準備】
請您提前10分鐘到達，並攜帶：
1. 個人履歷一份
2. 身分證正本
3. 相關資格證書（如有）

如您時間不便，請及時與我聯絡，我們可以協調調整。

期待與您交流！

敬祝 順心

{{公司名稱}} 人力資源部
{{聯絡人姓名}}
{{聯絡電話}}
{{日期}}`,
    variables: [],
    isFavorite: true,
    source: 'mock',
    createdAt: '2024-01-18T10:00:00.000Z',
    updatedAt: '2024-01-18T10:00:00.000Z',
  },
  {
    id: 't5',
    title: '節假日放假通知',
    category: '通知公告類',
    content: `關於{{節假日名稱}}放假安排的通知

公司各部門：

根據國家法定節假日安排，結合公司實際情況，現將{{節假日名稱}}放假安排通知如下：

一、放假時間
{{放假開始日期}}至{{放假結束日期}}，共 {{天數}} 天。

二、上班安排
{{上班日期}}（星期{{星期幾}}）正常上班。

三、注意事項
1. 請各部門在放假前做好工作交接，確保假期期間業務正常運作。
2. 請妥善保管個人財物，注意出行安全。
3. 如有緊急事項，請及時聯絡相關負責人。

祝大家佳節愉快！

{{公司名稱}} 人力資源部
{{日期}}`,
    variables: [],
    isFavorite: false,
    source: 'mock',
    createdAt: '2024-01-19T10:00:00.000Z',
    updatedAt: '2024-01-19T10:00:00.000Z',
  },
  {
    id: 'drive_offer_email',
    title: 'offer 錄取通知信',
    category: '面試溝通話術類',
    content: `主旨：{{公司名稱}}錄取通知 - {{職缺}}

{{候選人姓名}} {{稱謂}}您好：

感謝您參加本公司此次人才招募，現已完成所有面試流程。

確認到職日期為 {{到職日期}}，請於到職日 {{報到時間}} 至 {{報到地址}} 辦理報到。

其他詳細報到須知請詳閱附件［錄取通知書］。

錄取部門與職務為 {{錄取部門}} {{職缺}} 一職。

若錄取通知書內容確認無誤，請於 {{回覆截止時間}} 前回覆此信件，以示確認報到。

謹代表全體經營團隊，歡迎您加入{{公司名稱}}。

若有任何疑問，歡迎來電或以訊息告知詢問，謝謝！

{{聯絡人姓名}}
{{聯絡電話}}
{{日期}}`,
    variables: [],
    isFavorite: true,
    source: 'mock',
    createdAt: '2026-04-28T04:43:52.710Z',
    updatedAt: '2026-04-28T04:43:52.710Z',
  },
  {
    id: 'drive_newcomer_info_reminder',
    title: '新人資料表與報到提醒信',
    category: '面試溝通話術類',
    content: `主旨：{{公司名稱}}報到資料填寫與報到提醒

{{新人姓名}}您好：

非常歡迎您即將成為{{公司名稱}}的一員，以下項目再請您協助完成：

1. 請見附件［新人資料表］，再麻煩填妥後於 {{新人資料表回傳期限}} 前回傳給我。

2. 請於報到日前下載 2 個 App：
- WhatsApp（請先自行註冊）
- 飛騰雲助理 App（報到當天會協助您設定及使用）

3. 【攜帶報到文件】
請依錄取通知書列示項目攜帶；其中最高學歷證書請協助攜帶正本，查核後會歸還。

4. 若未曾開戶台北富邦銀行，可先使用以下連結線上開戶：
https://www.fubon.com/banking/event/deposit/FubonDSAPromotion/index.html

5. 【服裝與儀容】
無任何限制，保持整潔舒服即可。

有任何問題歡迎來電或 email 聯繫。

{{聯絡人姓名}}
{{聯絡電話}}
{{日期}}`,
    variables: [],
    isFavorite: true,
    source: 'mock',
    createdAt: '2026-04-28T04:43:52.710Z',
    updatedAt: '2026-04-28T04:43:52.710Z',
  },
];

// 初始化時擷取變數
MOCK_TEMPLATES.forEach((t) => {
  t.variables = extractVariables(t.content);
});

const TEMPLATE_STORAGE_KEY = '__hr_workbench_templateList';
const HISTORY_STORAGE_KEY = '__hr_workbench_templateHistory';

export function initTemplateList(): ITemplate[] {
  try {
    const item = scopedStorage.getItem(TEMPLATE_STORAGE_KEY);
    if (item) {
      const saved = JSON.parse(item) as ITemplate[];
      if (Array.isArray(saved)) {
        const savedIds = new Set(saved.map((t) => t?.id));
        const missingDefaults = MOCK_TEMPLATES.filter((t) => !savedIds.has(t.id));
        return [...saved, ...missingDefaults];
      }
      return saved;
    }
  } catch {
    /* ignore */
  }
  return MOCK_TEMPLATES;
}

export function initTemplateHistory(): ITemplateHistory[] {
  try {
    const item = scopedStorage.getItem(HISTORY_STORAGE_KEY);
    if (item) return JSON.parse(item) as ITemplateHistory[];
  } catch {
    /* ignore */
  }
  return [];
}

export { TEMPLATE_STORAGE_KEY, HISTORY_STORAGE_KEY, extractVariables };
