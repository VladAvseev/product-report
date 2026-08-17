import { InvoiceForm } from './components/InvoiceForm';
import { InvoiceTable } from './components/InvoiceTable';

export const InvoicesPage = () => (
  <div>
    <h1>Накладные</h1>
    <InvoiceForm />
    <InvoiceTable />
  </div>
);