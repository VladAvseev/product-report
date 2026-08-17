import { request } from '@/shared/api/request';
import type { Invoice, InvoiceItem } from '@/shared/api/types';

export interface InvoiceInput {
  number: string;
  date: string;
  items: InvoiceItem[];
}

export function createInvoice(input: InvoiceInput): Promise<Invoice> {
  return request<Invoice>('/api/invoices', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateInvoice(id: string, input: InvoiceInput): Promise<Invoice> {
  return request<Invoice>(`/api/invoices/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteInvoice(id: string): Promise<void> {
  return request<{ ok: boolean }>(`/api/invoices/${id}`, { method: 'DELETE' }).then(() => undefined);
}