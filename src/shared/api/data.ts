import { request } from './request';
import type { Db } from './types';

export function fetchData(): Promise<Db> {
  return request<Db>('/api/data');
}