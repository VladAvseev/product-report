import { Route } from 'react-router-dom';
import { ReportPage } from '../Page';

export const reportRoute = () => <Route path="/report" element={<ReportPage />} />;