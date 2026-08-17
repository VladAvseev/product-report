import { Route } from 'react-router-dom';
import { ProductsPage } from '../Page';

export const productsRoute = () => <Route path="/products" element={<ProductsPage />} />;