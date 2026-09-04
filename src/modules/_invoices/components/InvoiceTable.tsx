import { useAtomValue, useSetAtom } from 'jotai';
import { deleteInvoice } from '../api/invoices';
import {
  dateAtom,
  editingIdAtom,
  emptyItems,
  errorAtom,
  itemsAtom,
  numberAtom,
  resetFormAtom,
} from '../atoms/formAtom';
import { dbAtom, reloadDataAtom } from '@/shared/data/dataAtom';
import { sortInvoices } from '@/shared/lib/report';
import type { Invoice } from '@/shared/api/types';

export const InvoiceTable = () => {
  const db = useAtomValue(dbAtom);
  const reload = useSetAtom(reloadDataAtom);
  const editingId = useAtomValue(editingIdAtom);
  const setNumber = useSetAtom(numberAtom);
  const setDate = useSetAtom(dateAtom);
  const setItems = useSetAtom(itemsAtom);
  const setEditingId = useSetAtom(editingIdAtom);
  const setError = useSetAtom(errorAtom);
  const resetForm = useSetAtom(resetFormAtom);

  const products = db?.products ?? [];
  const productIds = products.map((product) => product.id);
  const invoices = sortInvoices(db?.invoices ?? []).reverse();

  const startEdit = (invoice: Invoice) => {
    setEditingId(invoice.id);
    setNumber(invoice.number);
    setDate(invoice.date);
    const map = emptyItems(productIds);
    for (const item of invoice.items) {
      if (map[item.productId]) {
        map[item.productId] = { arrived: String(item.arrived), departed: String(item.departed) };
      }
    }
    setItems(map);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить накладную?')) {
      return;
    }
    try {
      await deleteInvoice(id);
      if (editingId === id) {
        resetForm();
      }
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления накладной');
    }
  };

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Номер</th>
          <th>Дата</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        {invoices.length === 0 && (
          <tr>
            <td colSpan={3} className="empty">
              Накладных пока нет
            </td>
          </tr>
        )}
        {invoices.map((invoice) => (
          <tr key={invoice.id}>
            <td>{invoice.number}</td>
            <td>{invoice.date}</td>
            <td className="actions">
              <button className="secondary" onClick={() => startEdit(invoice)}>
                Изменить
              </button>
              <button className="danger" onClick={() => handleDelete(invoice.id)}>
                Удалить
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};