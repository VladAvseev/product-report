import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { createApiRouter } from './api/router';

export default defineConfig({
  plugins: [pluginReact()],
  resolve: {
    alias: {
      '@': './src',
    },
  },
  server: {
    port: Number(process.env.DEV_PORT) || 3000,
    open: true,
    historyApiFallback: true,
    setup: ({ server }) => {
      server.middlewares.use(createApiRouter());
    },
  },
  html: {
    template: './public/index.html',
    title: process.env.APP_TITLE || 'Product Report',
  },
});
