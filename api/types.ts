export interface Product {
  id: string;
  name: string;
  initialVolume: number;
  order: number;
}

export interface InvoiceItem {
  productId: string;
  arrived: number;
  departed: number;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  items: InvoiceItem[];
}

export interface Db {
  products: Product[];
  invoices: Invoice[];
}
