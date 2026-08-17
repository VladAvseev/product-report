import type { Invoice, Product } from '../api/types';

export interface ReportCell {
  arrived: number;
  departed: number;
  remaining: number;
}

export interface ReportRow {
  invoice: Invoice | null;
  cells: Record<string, ReportCell>;
}

export function sortProducts(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const aOrder = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
    const bOrder = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
    return aOrder - bOrder;
  });
}

export function sortInvoices(invoices: Invoice[]): Invoice[] {
  return [...invoices].sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.number.localeCompare(b.number) || a.id.localeCompare(b.id),
  );
}

export function computeReport(products: Product[], invoices: Invoice[]): ReportRow[] {
  const sortedProducts = sortProducts(products);
  const remaining: Record<string, number> = {};
  for (const product of sortedProducts) {
    remaining[product.id] = product.initialVolume;
  }

  const initialRow: ReportRow = {
    invoice: null,
    cells: Object.fromEntries(
      sortedProducts.map((product) => [
        product.id,
        { arrived: 0, departed: 0, remaining: remaining[product.id] },
      ]),
    ),
  };

  const rows: ReportRow[] = [initialRow];

  for (const invoice of sortInvoices(invoices)) {
    const cells: ReportRow['cells'] = {};
    for (const product of sortedProducts) {
      const item = invoice.items.find((i) => i.productId === product.id);
      const arrived = item?.arrived ?? 0;
      const departed = item?.departed ?? 0;
      remaining[product.id] = remaining[product.id] + arrived - departed;
      cells[product.id] = { arrived, departed, remaining: remaining[product.id] };
    }
    rows.push({ invoice, cells });
  }

  return rows;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}