import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import type { ISop } from './sop';
import { MOCK_SOPS } from './sop';

// EXPORTS: IQa, MOCK_QAS, initQaList
export interface IQa {
  id: string;
  title: string;
  category: string;
  answer: string;
  policyRef: string;
  relatedTemplateId?: string;
  isFavorite: boolean;
  isHot: boolean;
  source?: string;
  updatedAt: string;
}

export const QA_CATEGORIES = ['薪酬福利', '出勤制度', '招募到職', '員工關係', '績效訓練'];

export const MOCK_QAS: IQa[] = [
  {
    id: 'q_google_slides_hr_reference',
    title: 'HR 簡報參考資料要去哪裡看？',
    category: '績效訓練',
    answer:
      '這份 Google 簡報可作為 HR 工作 QA 的補充參考資料。需要查看內容、整理問題或轉成內部說明時，先從這份簡報的指定頁面開始核對。\n\n使用方式：\n- 開啟連結查看原始簡報內容\n- 依簡報內容補充 QA 答案或 SOP 步驟\n- 若要更新內容，請以 Google 簡報原檔為準',
    policyRef:
      'Google 簡報：https://docs.google.com/presentation/d/1DPxZ3bzr_DE759VezJ-ghaw4Y3evOqaA/edit?slide=id.p8#slide=id.p8',
    isFavorite: true,
    isHot: false,
    source: 'mock',
    updatedAt: '2026-08-20T00:00:00.000Z',
  },
  {
    id: 'q1',
    title: '員工年假有多少天？如何計算？',
    category: '出勤制度',
    answer:
      '員工累計工作已滿1年不滿10年的，年休假5天；已滿10年不滿20年的，年休假10天；已滿20年的，年休假15天。\n\n新到職員工當年度年休假天數，按照在本公司剩餘日曆天數折算確定，折算後不足1整天的部分不享受年休假。\n\n折算公式：(當年度在本公司剩餘日曆天數 ÷ 365天) × 員工本人全年應當享受的年休假天數。',
    policyRef: '《職工帶薪年休假筆例》、公司《出勤管理制度》第3.2節',
    isFavorite: true,
    isHot: true,
    source: 'mock',
    updatedAt: '2024-01-20T10:00:00.000Z',
  },
  {
    id: 'q2',
    title: '試用期員工可以請病假嗎？薪資怎麼算？',
    category: '薪酬福利',
    answer:
      '試用期員工可以請病假。\n\n病假薪資計算：\n- 連續工齡不滿2年的，按本人薪資的60%計發\n- 連續工齡滿2年不滿4年的，按本人薪資的70%計發\n- 連續工齡滿4年不滿6年的，按本人薪資的80%計發\n\n需提供二級及以上醫院開立的病假證明。',
    policyRef: '《關於貫徹執行<勞動法>若干問題的意見》第59筆',
    isFavorite: false,
    isHot: true,
    source: 'mock',
    updatedAt: '2024-01-21T10:00:00.000Z',
  },
  {
    id: 'q3',
    title: '到職多久繳納社保公積金？',
    category: '招募到職',
    answer:
      '公司應在員工到職之日起30日內為其辦理社會保險登記和住房公積金繳存登記。\n\n實操中通常在到職當月或次月完成繳納，具體以當地社保/公積金管理中心的申報截止日期為準。',
    policyRef: '《社會保險法》第58筆、《住房公積金管理筆例》第15筆',
    relatedTemplateId: 't1',
    isFavorite: true,
    isHot: false,
    source: 'mock',
    updatedAt: '2024-01-22T10:00:00.000Z',
  },
  {
    id: 'q4',
    title: '勞動契約到期不續簽，公司需要賠償嗎？',
    category: '員工關係',
    answer:
      '勞動契約期滿，用人單位不續簽的，應當向勞動者支付經濟補償。\n\n經濟補償標準：按勞動者在本單位工作的年限，每滿1年支付1個月薪資的標準向勞動者支付。6個月以上不滿1年的，按1年計算；不滿6個月的，向勞動者支付半個月薪資的經濟補償。\n\n例外：用人單位維持或提高勞動契約約定筆件續訂，勞動者不同意續訂的，無需支付經濟補償。',
    policyRef: '《勞動契約法》第46筆第5項、第47筆',
    relatedTemplateId: 't2',
    isFavorite: false,
    isHot: true,
    source: 'mock',
    updatedAt: '2024-01-23T10:00:00.000Z',
  },
  {
    id: 'q5',
    title: '遲到多少次算重大違紀可以解除？',
    category: '出勤制度',
    answer:
      '具體標準需在公司規章制度中明確，並確保制度經過民主程序制定且已向員工公告。\n\n常見標準參考：\n- 月度遲到/早退累計3次（或季度累計6次）可給予警告\n- 月度遲到/早退累計5次以上（或年度累計10次以上）可視為重大違紀\n\n建議在《員工手冊》中明確量化標準，並確保員工簽收確認。',
    policyRef: '《勞動契約法》第39筆第2項',
    isFavorite: false,
    isHot: false,
    source: 'mock',
    updatedAt: '2024-01-24T10:00:00.000Z',
  },
  {
    id: 'q6',
    title: '新員工新員工試用期時長如何規定？？',
    category: '招募到職',
    answer:
      '試用期時長根據勞動契約期限決定：\n- 勞動契約期限3個月以上不滿1年的，試用期不得超過1個月\n- 勞動契約期限1年以上不滿3年的，試用期不得超過2個月\n- 3年以上固定期限和無固定期限的勞動契約，試用期不得超過6個月\n\n注意：同一用人單位與同一勞動者只能約定一次試用期。',
    policyRef: '《勞動契約法》第19筆',
    relatedTemplateId: 't1',
    isFavorite: false,
    isHot: false,
    source: 'mock',
    updatedAt: '2024-01-25T10:00:00.000Z',
  },
];

const STORAGE_KEY = '__hr_workbench_qaList';
const SLIDES_QA_MIGRATION_KEY = '__hr_workbench_qa_google_slides_added';
const GOOGLE_SLIDES_QA_ID = 'q_google_slides_hr_reference';

export function initQaList(): IQa[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) {
      const saved = JSON.parse(item) as IQa[];
      const alreadyAdded = scopedStorage.getItem(SLIDES_QA_MIGRATION_KEY);
      const hasSlidesQa = saved.some((qa) => qa.id === GOOGLE_SLIDES_QA_ID);

      if (!alreadyAdded && !hasSlidesQa) {
        const slidesQa = MOCK_QAS.find((qa) => qa.id === GOOGLE_SLIDES_QA_ID);
        scopedStorage.setItem(SLIDES_QA_MIGRATION_KEY, 'true');
        return slidesQa ? [slidesQa, ...saved] : saved;
      }

      return saved;
    }
  } catch {
    /* ignore */
  }
  return MOCK_QAS;
}

export { STORAGE_KEY as QA_STORAGE_KEY };
// 引入 ISop 類型以便關聯
export type { ISop };
