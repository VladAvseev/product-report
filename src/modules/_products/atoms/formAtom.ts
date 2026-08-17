import { dbAtom } from '@/shared/data/dataAtom';
import { atom } from 'jotai';

export interface FormState {
  name: string;
  initialVolume: string;
  order: string;
}

export const formAtom = atom<FormState>({ name: '', initialVolume: '', order: '' });
export const editingIdAtom = atom<string | null>(null);
export const errorAtom = atom<string | null>(null);

export const resetFormAtom = atom(null, (get, set) => {
  const products = get(dbAtom)?.products ?? [];
  set(formAtom, { name: '', initialVolume: '', order: String(products.length + 1) });
  set(editingIdAtom, null);
  set(errorAtom, null);
});
