import { request } from '@/shared/api/request';
import type { Product } from '@/shared/api/types';

export interface ProductInput {
  name: string;
  initialVolume: number;
  order?: number;
}

export function createProduct(input: ProductInput): Promise<Product> {
  return request<Product>('/api/products', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateProduct(id: string, input: ProductInput): Promise<Product> {
  return request<Product>(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteProduct(id: string): Promise<void> {
  return request<{ ok: boolean }>(`/api/products/${id}`, { method: 'DELETE' }).then(() => undefined);
}