import { Fragment } from 'react';
import { useAtomValue } from 'jotai';
import { dbAtom } from '@/shared/data/dataAtom';
import { computeReport, formatNumber, sortProducts } from '@/shared/lib/report';
import styles from './ReportTable.module.css';

export const ReportTable = () => {
  const db = useAtomValue(dbAtom);
  const products = sortProducts(db?.products ?? []);
  const rows = computeReport(db?.products ?? [], db?.invoices ?? []);

  return (
    <>
      {products.length === 0 ? (
        <div className="empty">Добавьте продукты в книгу продуктов</div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={`${styles.report} data-table`}>
            <thead>
              <tr>
                <th rowSpan={2}>Накладная</th>
                <th rowSpan={2}>Дата</th>
                {products.map((product) => (
                  <th key={product.id} colSpan={3}>
                    {product.name}
                  </th>
                ))}
              </tr>
              <tr>
                {products.map((product) => (
                  <Fragment key={product.id}>
                    <th>Прибыло</th>
                    <th>Убыло</th>
                    <th>Осталось</th>
                  </Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const rowKey = row.invoice?.id ?? 'initial';
                return (
                  <tr key={rowKey}>
                    <td>{row.invoice ? row.invoice.number : '—'}</td>
                    <td className={styles.dateCell}>
                      {row.invoice ? row.invoice.date : 'Начальный остаток'}
                    </td>
                    {products.map((product) => {
                      const cell = row.cells[product.id];
                      return (
                        <Fragment key={product.id}>
                          <td>{formatNumber(cell.arrived)}</td>
                          <td>{formatNumber(cell.departed)}</td>
                          <td className={styles.remaining}>{formatNumber(cell.remaining)}</td>
                        </Fragment>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};