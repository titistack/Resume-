# ORBIT — Premium Multi-Purpose Admin Dashboard

ORBIT is a complete, bilingual (Persian / English) admin dashboard template built with
React, Tailwind CSS, React Router, Recharts and Lucide icons. It is designed as a
reusable foundation for e-commerce, agency, clinic, education, SaaS and service
businesses — the data layer is generic and easy to connect to a real API later.

This is a **frontend-only** project. There is no backend, database or authentication;
all records live in React state seeded from realistic mock data.

## Features

- **11 fully built pages** — Overview, Customers, Products & Services, Orders,
  Transactions, Projects, Tasks, Team Members, Reports, Settings and Help & Support.
- **Complete Persian/English support** — every page, table, form, chart, toast and
  empty state is translated. Persian is the default and flips the entire layout to RTL
  (sidebar moves to the right, directional icons mirror). Preferences persist in
  localStorage.
- **Dark and light themes** with four accent presets, saved locally.
- **Working CRUD** for customers, products, projects, tasks and team members, plus
  order/transaction status management — all through React Context.
- **Interactive Recharts analytics** — revenue with daily/weekly/monthly filters,
  activity bars, customer growth, orders by category, project and team performance.
- **Real table behaviour** — search, multi-field filtering, column sorting,
  pagination and CSV export.
- **Command palette** (`⌘K` / `Ctrl+K`) with global search across pages and records.
- **Notifications and profile menus**, toast feedback, validated forms, confirmation
  dialogs, skeleton loading states and empty states.
- **Responsive** from large desktop to mobile: the sidebar becomes a drawer, tables
  scroll inside their cards, and no horizontal page overflow occurs.
- **Kanban task board** with native drag-and-drop plus menu-based status changes.

## Tech stack

- React 18 + Vite
- Tailwind CSS 3 (design tokens via CSS variables)
- React Router 6
- Recharts
- Lucide React
- React Context API (`ThemeContext`, `LanguageContext`, `ToastContext`, `DataContext`)

## Project structure

```text
src/
  components/
    layout/      Sidebar, Header, MainLayout, CommandPalette, menus
    common/      Button, Card, Modal, DataTable, Pagination, StatCard, …
    charts/      RevenueChart, ActivityChart, Sparkline, ChartTooltip
  contexts/      Theme, Language (i18n + RTL), Toast, Data (mock store)
  data/          mockData.js + per-page translation namespaces
  hooks/         useTable (search / filter / sort / pagination)
  lib/           helpers (cn, CSV, pagination, navigation)
  pages/         one file per route + page-specific components
  App.jsx        providers + routes
  index.css      theme tokens and shared utilities
```

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run preview    # preview the build on port 3000
```

## Theming and localisation

- Colours, radii and shadows are defined once as CSS variables in `src/index.css`;
  Tailwind exposes them as `bg-card`, `text-ink`, `border-line`, `text-accent`, etc.
- Theme, accent colour, language, date/time format, sidebar state, profile and
  notification preferences are stored in localStorage.
- Translation namespaces live in `src/data/translations/` and are auto-loaded, so a
  new page can ship its own namespace without touching shared code.

## Notes

- Records are seeded from `src/data/mockData.js` and reset when the page reloads;
  user preferences persist. Connect the functions in `src/contexts/DataContext.jsx`
  to an API to make the dashboard production-ready.
- `resume-site.zip` is an unrelated artefact from the repository's history and is not
  used by the application.
