import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Db, Invoice, InvoiceItem, Product } from './types';

const DB_PATH = join(dirname(fileURLToPath(import.meta.url)), 'db.json');

const EMPTY_DB: Db = { products: [], invoices: [] };

export function loadDb(): Db {
  if (!existsSync(DB_PATH)) {
    return structuredClone(EMPTY_DB);
  }

  try {
    const raw = readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<Db>;
    const products = Array.isArray(parsed.products) ? parsed.products : [];
    return {
      products: products.map((product, index) => ({
        ...product,
        order: typeof product.order === 'number' ? product.order : index + 1,
      })),
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
    };
  } catch {
    return structuredClone(EMPTY_DB);
  }
}

export function saveDb(db: Db): void {
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

export function newId(): string {
  return randomUUID();
}

export function normalizeInvoiceItems(items: InvoiceItem[], products: Product[]): InvoiceItem[] {
  return products.map((product) => {
    const existing = items.find((item) => item.productId === product.id);
    return {
      productId: product.id,
      arrived: existing ? existing.arrived : 0,
      departed: existing ? existing.departed : 0,
    };
  });
}

export function toInvoice(
  data: Partial<Invoice> & { number: string; date: string },
  products: Product[],
): Omit<Invoice, 'id'> {
  return {
    number: String(data.number ?? ''),
    date: String(data.date ?? ''),
    items: normalizeInvoiceItems(Array.isArray(data.items) ? data.items : [], products),
  };
}