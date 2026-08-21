import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

export type DocumentStatus = 'missing' | 'received' | 'notNeeded';

export interface IDocumentTrack {
  id: string;
  ownerName: string;
  scenario: string;
  dueDate?: string;
  remark?: string;
  items: {
    id: string;
    title: string;
    status: DocumentStatus;
  }[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = '__hr_workbench_documentTracks';

export function initDocumentTracks(): IDocumentTrack[] {
  try {
    const item = scopedStorage.getItem(STORAGE_KEY);
    if (item) return JSON.parse(item) as IDocumentTrack[];
  } catch {
    /* ignore */
  }
  return [];
}

export { STORAGE_KEY as DOCUMENT_STORAGE_KEY };
