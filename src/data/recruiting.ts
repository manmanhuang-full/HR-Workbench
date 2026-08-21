import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

export type RecruitingStage =
  | '待聯絡'
  | '已邀約'
  | '待面試'
  | '面試完成'
  | '錄取'
  | '婉拒'
  | '人才庫';

export interface IRecruitingCandidate {
  id: string;
  candidateName: string;
  jobTitle: string;
  source?: string;
  stage: RecruitingStage;
  interviewDate?: string;
  interviewer?: string;
  nextStep?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export const RECRUITING_STAGES: RecruitingStage[] = [
  '待聯絡',
  '已邀約',
  '待面試',
  '面試完成',
  '錄取',
  '婉拒',
  '人才庫',
];

const STORAGE_KEY = '__hr_workbench_recruitingCandidates';

export function initRecruitingCandidates(): IRecruitingCandidate[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IRecruitingCandidate[];
  } catch {
    /* ignore */
  }
  return [];
}

export { STORAGE_KEY as RECRUITING_STORAGE_KEY };
