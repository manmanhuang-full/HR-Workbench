import { useState, useEffect, useCallback } from 'react';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

/**
 * 通用 localStorage 持久化 hook
 * - 初始值：函數初始化可自行處理 localStorage 合併；固定值則直接讀取 localStorage
 * - 寫入：state 變化自動同步到 localStorage
 * - key 自動按 appId 隔离（透過 scopedStorage）
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (initialValue instanceof Function) {
      return initialValue();
    }

    try {
      const item = scopedStorage.getItem(key);
      if (item !== null && item !== undefined && item !== '') {
        return JSON.parse(item) as T;
      }
    } catch {
      // 解析失敗，用初始值
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      scopedStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // 存儲失败忽略（如隱私模式）
    }
  }, [key, storedValue]);

  const setValue = useCallback<React.Dispatch<React.SetStateAction<T>>>(
    (value) => {
      setStoredValue((prev) =>
        value instanceof Function ? (value as (prev: T) => T)(prev) : value,
      );
    },
    [],
  );

  return [storedValue, setValue];
}
