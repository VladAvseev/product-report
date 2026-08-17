import { useEffect } from 'react';
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { useSetAtom } from 'jotai';
import { reloadDataAtom } from '@/shared/data/dataAtom';
import { invoicesRoute } from '@/modules/_invoices/index/route';
import { productsRoute } from '@/modules/_products/index/route';
import { reportRoute } from '@/modules/_report/index/route';

const App = () => {
  const reload = useSetAtom(reloadDataAtom);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <BrowserRouter>
      <div className="app">
        <nav className="nav">
          <NavLink
            to="/products"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Продукты
          </NavLink>
          <NavLink
            to="/invoices"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Накладные
          </NavLink>
          <NavLink
            to="/report"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Таблица
          </NavLink>
        </nav>
        <main className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/products" replace />} />
            {productsRoute()}
            {invoicesRoute()}
            {reportRoute()}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;