import { useAtomValue, useSetAtom } from 'jotai';
import { deleteProduct } from '../api/products';
import { editingIdAtom, errorAtom, formAtom, resetFormAtom } from '../atoms/formAtom';
import { dbAtom, reloadDataAtom } from '@/shared/data/dataAtom';
import { sortProducts } from '@/shared/lib/report';
import type { Product } from '@/shared/api/types';

export const ProductTable = () => {
  const db = useAtomValue(dbAtom);
  const reload = useSetAtom(reloadDataAtom);
  const editingId = useAtomValue(editingIdAtom);
  const setEditingId = useSetAtom(editingIdAtom);
  const setForm = useSetAtom(formAtom);
  const setError = useSetAtom(errorAtom);
  const resetForm = useSetAtom(resetFormAtom);

  const products = sortProducts(db?.products ?? []);

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      initialVolume: String(product.initialVolume),
      order: String(product.order),
    });
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить продукт? Данные о нём исчезнут из всех накладных.')) {
      return;
    }
    try {
      await deleteProduct(id);
      if (editingId === id) {
        resetForm();
      } else {
        setError(null);
      }
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления продукта');
    }
  };

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>№</th>
          <th>Название</th>
          <th>Начальный объём, г</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        {products.length === 0 && (
          <tr>
            <td colSpan={4} className="empty">
              Продуктов пока нет
            </td>
          </tr>
        )}
        {products.map((product) => (
          <tr key={product.id}>
            <td>{product.order}</td>
            <td>{product.name}</td>
            <td>{product.initialVolume}</td>
            <td className="actions">
              <button className="secondary" onClick={() => startEdit(product)}>
                Изменить
              </button>
              <button className="danger" onClick={() => handleDelete(product.id)}>
                Удалить
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};