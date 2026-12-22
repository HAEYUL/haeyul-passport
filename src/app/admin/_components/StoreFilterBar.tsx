'use client';

import { useState, useEffect, useCallback } from 'react';
import { getStores } from '@/app/admin/actions';
import { getStoreAdminColor } from '@/lib/storeColors';
import { tabPillClass } from './TabPill';
import type { Store } from '@/types/database';

interface StoreFilterBarProps {
  value: string | null;
  onChange: (storeId: string | null) => void;
}

/**
 * 관리자 화면 공용 매장 필터. null이면 "전체"입니다.
 */
export default function StoreFilterBar({ value, onChange }: StoreFilterBarProps) {
  const [stores, setStores] = useState<Store[] | null>(null);

  const fetchStores = useCallback(async () => {
    const result = await getStores();
    if (result.success && result.data) {
      setStores(result.data);
    }
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  if (!stores || stores.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-pressed={value === null}
        className={tabPillClass(value === null)}
      >
        전체
      </button>
      {stores.map((s) => {
        const color = getStoreAdminColor(s.name);
        const selected = value === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            aria-pressed={selected}
            className={tabPillClass(false)}
            style={
              selected
                ? { backgroundColor: color.border, borderColor: color.border, color: '#FFFFFF', fontWeight: 700 }
                : undefined
            }
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: selected ? '#FFFFFF' : color.border }} />
            {s.name}
          </button>
        );
      })}
    </div>
  );
}
