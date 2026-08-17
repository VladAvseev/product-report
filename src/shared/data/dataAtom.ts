import { atom } from 'jotai';
import { fetchData } from '../api/data';
import type { Db } from '../api/types';

export const dbAtom = atom<Db | null>(null);
export const loadingAtom = atom(true);
export const errorAtom = atom<string | null>(null);

export const reloadDataAtom = atom(
  null,
  async (_get, set) => {
    try {
      const next = await fetchData();
      set(dbAtom, next);
      set(errorAtom, null);
    } catch (err) {
      set(errorAtom, err instanceof Error ? err.message : 'Не удалось загрузить данные');
    } finally {
      set(loadingAtom, false);
    }
  },
);