import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import { MOCK_SOPS } from './sop';

// SOP
const SOP_STORAGE_KEY = '__hr_workbench_sopList';

export function initSopList() {
  try {
    const item = scopedStorage.getItem(SOP_STORAGE_KEY);
    if (item) {
      const saved = JSON.parse(item);
      if (Array.isArray(saved)) {
        const savedIds = new Set(saved.map((s) => s?.id));
        const missingDefaults = MOCK_SOPS.filter((s) => !savedIds.has(s.id));
        return [...saved, ...missingDefaults];
      }
      return saved;
    }
  } catch {
    /* ignore */
  }
  return MOCK_SOPS;
}

export { SOP_STORAGE_KEY };

export const SOP_CATEGORIES = ['招募類', '到職類', '離職類', '調動類', '出勤類', '系統類', '其他'];
