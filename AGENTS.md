# AGENTS.md

## О проекте

Приложение «Учёт питания» для ведения книги продуктов и накладных. Позволяет вести справочник продуктов с начальными объёмами, оформлять накладные на приход/расход и просматривать сводную таблицу остатков по каждому продукту. Данные хранятся в JSON-файле (`api/db.json`), REST API поднимается внутри dev-сервера.

## Стек

- **Runtime:** React 19
- **Сборщик:** Rsbuild (на основе Rspack)
- **Язык:** TypeScript (strict mode)
- **Линтер:** ESLint 9 (flat config)
- **Форматтер:** Prettier
- **Состояние:** jotai
- **Роутинг:** react-router-dom v7
- **Окружение:** Node.js с ES-модулями (`"type": "module"`)

## Архитектура

- `src/modules/_<name>` — изолированный модуль страницы со своей структурой:
  - `index/route.tsx` — функция роута страницы, возвращающая `<Route>` и вызываемая в общем роутере в `App.tsx`;
  - `Page.tsx` — корневой компонент страницы;
  - `api/` — запросы к бэкенду конкретного модуля;
  - `atoms/` — jotai-состояния страницы/компонентов;
  - `components/` — декомпозиция страницы на компоненты; стили компонентов — CSS modules (`*.module.css`).
- `src/shared` — общие переиспользуемые сущности:
  - `api/` — хелпер запросов, `fetchData`, общие типы;
  - `data/` — jotai-атомы данных (`dbAtom`, `loadingAtom`, `errorAtom`, `reloadDataAtom`);
  - `lib/` — бизнес-логика отчёта (`computeReport`, сортировки, форматирование).
- `api/` — бэкенд (роутер `router.ts`, работа с JSON-БД `db.ts`, типы `types.ts`), подключается как middleware dev-сервера в `rsbuild.config.ts`.
- Глобальные/общие стили — `src/styles.css`; специфичные стили страниц — CSS modules в компонентах.

## Команды

Команда - Описание
`npm run dev` - Запуск dev-сервера с HMR и REST API
`npm run build` - Production-сборка в `dist/`
`npm run preview` - Просмотр production-сборки локально
`npm run lint` - Проверка кода линтером ESLint (только вывод ошибок)
`npm run typecheck` - Проверка типов через `tsc --noEmit`
`npm run format` - Форматирование всего проекта через Prettier