import { reloadDataAtom } from '@/shared/data/dataAtom';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import type { FormEvent } from 'react';
import { createProduct, updateProduct } from '../api/products';
import { editingIdAtom, errorAtom, formAtom, resetFormAtom } from '../atoms/formAtom';

export const ProductForm = () => {
  const reload = useSetAtom(reloadDataAtom);
  const resetForm = useSetAtom(resetFormAtom);
  const [form, setForm] = useAtom(formAtom);
  const editingId = useAtomValue(editingIdAtom);
  const [error, setError] = useAtom(errorAtom);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim();
    const initialVolume = Number(form.initialVolume);
    const order = form.order.trim() === '' ? undefined : Number(form.order);

    if (!name) {
      setError('Укажите название продукта');
      return;
    }

    const input = { name, initialVolume, order };

    try {
      if (editingId) {
        await updateProduct(editingId, input);
      } else {
        await createProduct(input);
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения продукта');
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{editingId ? 'Редактирование продукта' : 'Новый продукт'}</h2>
      <div className="form-row">
        <label>
          Порядковый номер
          <input
            type="number"
            min={1}
            step={1}
            value={form.order}
            placeholder="№"
            onChange={(event) => setForm((prev) => ({ ...prev, order: event.target.value }))}
          />
        </label>
        <label>
          Название
          <input
            type="text"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Например: Мука"
          />
        </label>
        <label>
          Начальный объём, г
          <input
            type="number"
            min={0}
            step="any"
            value={form.initialVolume}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, initialVolume: event.target.value }))
            }
            placeholder="0"
          />
        </label>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="form-actions">
        <button type="submit">{editingId ? 'Сохранить' : 'Добавить'}</button>
        {editingId && (
          <button type="button" className="secondary" onClick={resetForm}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
};
