import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

export interface IApprovalPerson {
  id: string;
  name: string;
  department?: string;
  group?: string;
  needsValson: boolean;
  needsMiles: boolean;
  note?: string;
  updatedAt: string;
}

export interface IApprovalCheck {
  personId: string;
  checked: boolean;
  checkedAt?: string;
}

const PEOPLE_STORAGE_KEY = '__hr_workbench_approvalPeople';
const CHECKS_STORAGE_KEY = '__hr_workbench_approvalChecks';
const QUEUE_STORAGE_KEY = '__hr_workbench_approvalWatchQueue';

const MOCK_APPROVAL_PEOPLE: IApprovalPerson[] = [
  {
    id: 'approval_afei',
    name: '阿飛 / MILES',
    needsValson: false,
    needsMiles: true,
    updatedAt: '2026-08-20T00:00:00.000Z',
  },
  {
    id: 'approval_valson',
    name: 'Valson',
    needsValson: true,
    needsMiles: false,
    updatedAt: '2026-08-20T00:00:00.000Z',
  },
  { id: 'approval_hlw012', name: '吳依珊 Tina Wu', department: 'FN', group: 'HR / Amber', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw094', name: '林佩穎 Sylvia Lin', department: 'HR', group: 'HR', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw105', name: '施家儀 Albee Shih', department: 'HR', group: 'HR', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit130', name: '黃玉芬 Manman Huang', department: 'HR', group: 'HR', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit117', name: '陳佳琪 Ariel Chen', department: 'AD', group: 'AD', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw086', name: '曾毅豪 Baron Tseng', department: 'MIS', group: 'Leon', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw021', name: '歐重廷 Carlos Ou', department: '研三部', group: '前端工程師', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw080', name: '劉威誠 Eagle Liu', department: '研三部', group: '前端工程師', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw114', name: '劉選吉 Leo Liu', department: '研三部', group: '資深技術經理 / Andy', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw106', name: '黃國欽 Jeff Huang', department: '研三部', group: '前端工程師', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw109', name: '陳柏鈞 Bill Chen', department: '研三部', group: '前端工程師', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit122', name: '余承龍 Hank Yu', department: '研三部', group: '副組長', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw017', name: '黃健哲 Jacky Huang', department: '研三部', group: '組長 / HR / Ben', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit126', name: '吳浚瑋 Jerry Wu', department: '研三部', group: '組長', needsValson: true, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit127', name: '林莉芸 Lena Lin', department: '研三部', group: '測試開發工程師', needsValson: true, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw056', name: '魏瑞民 Cliff Wei', department: '研三部', group: 'JAVA工程師', needsValson: true, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw076', name: '徐子林 Arron Hsu', department: '研三部', group: 'JAVA工程師', needsValson: true, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw101', name: '張偉宸 Mark Zang', department: '研三部', group: '前端工程師', needsValson: true, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw102', name: '蔡明翰 Gary Cai', department: '研三部', group: '前端工程師', needsValson: true, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit128', name: '林季民 Alvin Lin', department: '研三部', group: '組長', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit129', name: '高圩坊 Agnes Kao', department: '研三部', group: '測試工程師', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw040', name: '倪莆昇 Paul Ni', department: '研五部', group: 'Python', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw104', name: '劉上宇 Sam Liu', department: '研五部', group: '資安', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw115', name: '簡志昂 Rex Chien', department: '研五部', group: '資安', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw018', name: '許家萌 Black Hsu', department: '研五部', group: '組長 / Peter', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw014', name: '王子文 Kevin Wang', department: '研五部', group: 'QA', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw082', name: '張因 Kore Jhang', department: '研五部', group: 'QA', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw067', name: '陳政廷 Williams Chen', department: '研五部', group: '組長', needsValson: false, needsMiles: true, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw097', name: '吳東霖 Tony Wu', department: '研五部', group: '前端工程師', needsValson: false, needsMiles: true, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw099', name: '曹友敬 Steve Tsao', department: '研五部', group: '前端工程師', needsValson: false, needsMiles: true, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw053', name: '莊雲鵬 Ken Chuang', department: '研五部', group: '組長 / Miles', needsValson: false, needsMiles: true, note: '簽核流程出現 Miles，需特別留意。', updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw010', name: '黃哲軒 John Huang', department: '研五部', group: 'JAVA工程師', needsValson: false, needsMiles: true, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw090', name: '曾文雅 Ariel Tseng', department: '研五部', group: '組長', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw093', name: '邱瓊誼 Caelyn Chiu', department: '研五部', group: 'QA', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw091', name: '周庭禎 Jane Jhou', department: '研五部', group: 'QA', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_hlw092', name: '黃意絜 Grimme Huang', department: '研五部', group: 'QA / Miles', needsValson: false, needsMiles: true, note: '簽核流程出現 Miles，需特別留意。', updatedAt: '2026-08-20T00:00:00.000Z' },
  { id: 'approval_fit125', name: '李秀晶 Siewjing Lee', department: '財務部', group: '剪輯師 / HR / David / Arvin', needsValson: false, needsMiles: false, updatedAt: '2026-08-20T00:00:00.000Z' },
];

function normalizeApprovalPerson(person: IApprovalPerson): IApprovalPerson {
  const valsonIds = new Set([
    'approval_fit126',
    'approval_fit127',
    'approval_hlw056',
    'approval_hlw076',
    'approval_hlw101',
    'approval_hlw102',
  ]);
  const milesIds = new Set([
    'approval_hlw067',
    'approval_hlw097',
    'approval_hlw099',
    'approval_hlw053',
    'approval_hlw010',
  ]);

  return {
    id: person.id,
    name: person.id === 'approval_afei' ? '阿飛 / MILES' : person.name,
    needsValson: valsonIds.has(person.id)
      ? true
      : person.id === 'approval_afei'
        ? false
        : Boolean(person.needsValson),
    needsMiles: milesIds.has(person.id)
      ? true
      : person.id === 'approval_afei'
        ? true
        : Boolean(person.needsMiles),
    updatedAt: person.updatedAt || '2026-08-20T00:00:00.000Z',
  };
}

export function initApprovalPeople(): IApprovalPerson[] {
  try {
    const item = scopedStorage.getItem(PEOPLE_STORAGE_KEY);
    if (item) {
      const saved = JSON.parse(item) as IApprovalPerson[];
      if (Array.isArray(saved)) {
        const normalizedSaved = saved
          .filter((person) => person.id !== 'approval_miles')
          .map(normalizeApprovalPerson);
        const savedIds = new Set(normalizedSaved.map((person) => person.id));
        const missingDefaults = MOCK_APPROVAL_PEOPLE.filter(
          (person) => !savedIds.has(person.id),
        ).map(normalizeApprovalPerson);
        return [...normalizedSaved, ...missingDefaults];
      }
    }
  } catch {
    /* ignore */
  }
  return MOCK_APPROVAL_PEOPLE.map(normalizeApprovalPerson);
}

export function initApprovalChecks(): IApprovalCheck[] {
  try {
    const item = scopedStorage.getItem(CHECKS_STORAGE_KEY);
    if (item) return JSON.parse(item) as IApprovalCheck[];
  } catch {
    /* ignore */
  }
  return [];
}

export { PEOPLE_STORAGE_KEY as APPROVAL_PEOPLE_STORAGE_KEY };
export { CHECKS_STORAGE_KEY as APPROVAL_CHECKS_STORAGE_KEY };
export { QUEUE_STORAGE_KEY as APPROVAL_QUEUE_STORAGE_KEY };
