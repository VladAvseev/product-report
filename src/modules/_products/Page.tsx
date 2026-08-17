import { ProductForm } from './components/ProductForm';
import { ProductTable } from './components/ProductTable';

export const ProductsPage = () => (
  <div>
    <h1>Продукты</h1>
    <ProductForm />
    <ProductTable />
  </div>
);