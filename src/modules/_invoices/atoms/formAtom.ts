import { atom } from 'jotai';
import { dbAtom } from '@/shared/data/dataAtom';

export interface ItemForm {
  arrived: string;
  departed: string;
}

export const numberAtom = atom('');
export const dateAtom = atom('');
export const itemsAtom = atom<Record<string, ItemForm>>({});
export const editingIdAtom = atom<string | null>(null);
export const errorAtom = atom<string | null>(null);

export function emptyItems(productIds: string[]): Record<string, ItemForm> {
  return Object.fromEntries(productIds.map((id) => [id, { arrived: '0', departed: '0' }]));
}

export const resetFormAtom = atom(null, (get, set) => {
  const productIds = (get(dbAtom)?.products ?? []).map((product) => product.id);
  set(editingIdAtom, null);
  set(numberAtom, '');
  set(dateAtom, '');
  set(itemsAtom, emptyItems(productIds));
  set(errorAtom, null);
});