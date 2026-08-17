import { Route } from 'react-router-dom';
import { InvoicesPage } from '../Page';

export const invoicesRoute = () => <Route path="/invoices" element={<InvoicesPage />} />;