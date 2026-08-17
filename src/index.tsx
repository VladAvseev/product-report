import App from '@/App';
import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Не найден корневой элемент');
}

const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
