import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadDb, newId, saveDb, toInvoice } from './db';
import type { Db, Invoice, InvoiceItem, Product } from './types';

const API_PREFIX = '/api';

type RouteHandler = (req: IncomingMessage, res: ServerResponse, id?: string) => Promise<void> | void;

type ApiMiddleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => void;

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Некорректный JSON в теле запроса'));
      }
    });
    req.on('error', reject);
  });
}

function toNumber(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.max(0, num) : 0;
}

function toProductInput(body: unknown): {
  name: string;
  initialVolume: number;
  order: number | undefined;
} {
  const data = (body ?? {}) as Record<string, unknown>;
  const order =
    data.order === undefined || data.order === null || data.order === ''
      ? undefined
      : Math.floor(toNumber(data.order));
  return {
    name: String(data.name ?? '').trim(),
    initialVolume: toNumber(data.initialVolume),
    order,
  };
}

function toInvoiceInput(body: unknown): { number: string; date: string; items: InvoiceItem[] } {
  const data = (body ?? {}) as Record<string, unknown>;
  const items = Array.isArray(data.items)
    ? (data.items as Array<Record<string, unknown>>).map((item) => ({
        productId: String(item.productId ?? ''),
        arrived: toNumber(item.arrived),
        departed: toNumber(item.departed),
      }))
    : [];
  return {
    number: String(data.number ?? ''),
    date: String(data.date ?? ''),
    items,
  };
}

function productRoutes(db: Db): Record<string, RouteHandler> {
  return {
    POST: async (req, res) => {
      const input = toProductInput(await readBody(req));
      if (!input.name) {
        sendJson(res, 400, { error: 'Название продукта обязательно' });
        return;
      }
      const product: Product = { id: newId(), ...input, order: input.order ?? db.products.length + 1 };
      db.products.push(product);
      saveDb(db);
      sendJson(res, 201, product);
    },
    PUT: async (req, res, id) => {
      const product = db.products.find((p) => p.id === id);
      if (!product) {
        sendJson(res, 404, { error: 'Продукт не найден' });
        return;
      }
      const input = toProductInput(await readBody(req));
      if (!input.name) {
        sendJson(res, 400, { error: 'Название продукта обязательно' });
        return;
      }
      product.name = input.name;
      product.initialVolume = input.initialVolume;
      product.order = input.order ?? product.order;
      saveDb(db);
      sendJson(res, 200, product);
    },
    DELETE: async (_req, res, id) => {
      const index = db.products.findIndex((p) => p.id === id);
      if (index === -1) {
        sendJson(res, 404, { error: 'Продукт не найден' });
        return;
      }
      db.products.splice(index, 1);
      for (const invoice of db.invoices) {
        invoice.items = invoice.items.filter((item) => item.productId !== id);
      }
      saveDb(db);
      sendJson(res, 200, { ok: true });
    },
  };
}

function invoiceRoutes(db: Db): Record<string, RouteHandler> {
  return {
    POST: async (req, res) => {
      const input = toInvoiceInput(await readBody(req));
      const invoice: Invoice = { id: newId(), ...toInvoice(input, db.products) };
      db.invoices.push(invoice);
      saveDb(db);
      sendJson(res, 201, invoice);
    },
    PUT: async (req, res, id) => {
      const invoice = db.invoices.find((i) => i.id === id);
      if (!invoice) {
        sendJson(res, 404, { error: 'Накладная не найдена' });
        return;
      }
      const input = toInvoiceInput(await readBody(req));
      Object.assign(invoice, toInvoice(input, db.products));
      saveDb(db);
      sendJson(res, 200, invoice);
    },
    DELETE: async (_req, res, id) => {
      const index = db.invoices.findIndex((i) => i.id === id);
      if (index === -1) {
        sendJson(res, 404, { error: 'Накладная не найдена' });
        return;
      }
      db.invoices.splice(index, 1);
      saveDb(db);
      sendJson(res, 200, { ok: true });
    },
  };
}

export function createApiRouter(): ApiMiddleware {
  return (req, res, next) => {
    const pathname = (req.url ?? '/').split('?')[0];

    if (!pathname.startsWith(API_PREFIX)) {
      next();
      return;
    }

    const rest = pathname.slice(API_PREFIX.length) || '/';
    const method = (req.method ?? 'GET').toUpperCase();

    void handle(rest, method, req, res);
  };
}

async function handle(
  path: string,
  method: string,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  try {
    const db = loadDb();

    if (path === '/' && method === 'GET') {
      sendJson(res, 200, db);
      return;
    }

    if (path === '/data' && method === 'GET') {
      sendJson(res, 200, db);
      return;
    }

    const resource = path.split('/').filter(Boolean);
    const id = resource[1];

    const routes =
      resource[0] === 'products'
        ? productRoutes(db)
        : resource[0] === 'invoices'
          ? invoiceRoutes(db)
          : null;

    const handler = routes?.[method];
    if (!handler || (id === undefined) !== (method === 'POST')) {
      sendJson(res, 404, { error: 'Маршрут не найден' });
      return;
    }

    await handler(req, res, id);
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : 'Внутренняя ошибка' });
  }
}