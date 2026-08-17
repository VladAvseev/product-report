import type { FormEvent } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { createInvoice, updateInvoice } from '../api/invoices';
import {
  dateAtom,
  editingIdAtom,
  errorAtom,
  itemsAtom,
  numberAtom,
  resetFormAtom,
} from '../atoms/formAtom';
import type { ItemForm } from '../atoms/formAtom';
import { dbAtom, reloadDataAtom } from '@/shared/data/dataAtom';
import { sortProducts } from '@/shared/lib/report';

export const InvoiceForm = () => {
  const db = useAtomValue(dbAtom);
  const reload = useSetAtom(reloadDataAtom);
  const resetForm = useSetAtom(resetFormAtom);
  const [number, setNumber] = useAtom(numberAtom);
  const [date, setDate] = useAtom(dateAtom);
  const [items, setItems] = useAtom(itemsAtom);
  const editingId = useAtomValue(editingIdAtom);
  const [error, setError] = useAtom(errorAtom);

  const products = sortProducts(db?.products ?? []);

  const setItem = (productId: string, field: keyof ItemForm, value: string) =>
    setItems((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], [field]: value },
    }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!number.trim()) {
      setError('Укажите номер накладной');
      return;
    }
    if (!date) {
      setError('Укажите дату накладной');
      return;
    }

    const payload = products.map((product) => ({
      productId: product.id,
      arrived: Number(items[product.id]?.arrived ?? 0),
      departed: Number(items[product.id]?.departed ?? 0),
    }));

    try {
      if (editingId) {
        await updateInvoice(editingId, { number: number.trim(), date, items: payload });
      } else {
        await createInvoice({ number: number.trim(), date, items: payload });
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения накладной');
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{editingId ? 'Редактирование накладной' : 'Новая накладная'}</h2>
      <div className="form-row">
        <label>
          Номер накладной
          <input
            type="text"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            placeholder="Например: №1"
          />
        </label>
        <label>
          Дата
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </div>

      <h3>Объёмы по продуктам</h3>
      {products.length === 0 ? (
        <div className="empty">Сначала добавьте продукты в книгу продуктов</div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Продукт</th>
              <th>Прибыло, г</th>
              <th>Убыло, г</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const item = items[product.id] ?? { arrived: '0', departed: '0' };
              return (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.arrived}
                      onChange={(event) => setItem(product.id, 'arrived', event.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.departed}
                      onChange={(event) => setItem(product.id, 'departed', event.target.value)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {error && <div className="error">{error}</div>}
      <div className="form-actions">
        <button type="submit" disabled={products.length === 0}>
          {editingId ? 'Сохранить' : 'Создать'}
        </button>
        {editingId && (
          <button type="button" className="secondary" onClick={resetForm}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
};