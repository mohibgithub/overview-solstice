# Solstice Analytics

<img width="1027" height="1532" alt="image" src="https://github.com/user-attachments/assets/4c236886-8ea5-4558-8e23-26dbffb6293c" />

Solstice Analytics is a responsive business operations dashboard built with React, TypeScript, and Vite. The current interface is branded **FlowDesk** and is a front-end prototype for managing projects, tasks, clients, team members, invoices, and sample analytics.

> **Current state:** this is a browser-only demo. It starts with sample records and saves changes in the current browser's `localStorage`. There is no API, database, authentication, or live billing integration yet. Different browsers and devices do not share data.

## Contents

- [Features available now](#features-available-now)
- [How the app works](#how-the-app-works)
- [Run locally](#run-locally)
- [Project structure](#project-structure)
- [Current limitations and work still needed](#current-limitations-and-work-still-needed)

## Features available now

- **Overview:** summary cards, revenue and project status charts, a compact project list, and a monthly goal card.
- **Projects:** create, edit, delete, search, and review projects with a client, owner, category, status, priority, progress, budget, and due date.
- **Tasks:** manage tasks on a four-column board (Backlog, In Progress, Review, and Done), filter by priority, and create, edit, move, or delete tasks.
- **Clients:** browse, search, add, edit, and remove client records.
- **Team:** browse and filter team members, add or remove a member, and change availability.
- **Transactions:** create, edit, delete, search, filter, sort, and paginate invoice records; export the current transaction data as CSV.
- **Analytics:** view project and transaction summaries and switch the chart period between six and twelve months.
- **Workspace settings:** change the workspace display name, choose light or dark appearance, and restore the original sample records.
- **Shared interface:** responsive navigation, a global search field, keyboard shortcut (`Ctrl/Cmd + K`), confirmation dialogs, toast messages, and GSAP page/modal transitions.

Records and the appearance preference are saved in browser storage. The charts and summary panels are derived from the app's sample or locally edited records, except for the monthly revenue series, which is currently static demo data.

## How the app works

1. Vite serves `index.html` and mounts the React app from `src/main.tsx`.
2. `src/App.tsx` owns the active page, sample records, modal state, theme, search, and create/update/delete handlers.
3. The first load reads saved values from `localStorage`. If none exist (or saved JSON cannot be read), the app uses the defaults in `src/data/flowdeskData.ts`.
4. The sidebar selects one of the dashboard sections. Each section receives the relevant records and callbacks from `App.tsx`; its component renders the UI and sends user actions back through those callbacks.
5. Updates are held in React state and written back to `localStorage`. A browser refresh keeps the changes on that browser. **Restore defaults** replaces the records with the bundled examples.
6. Overview and analytics components calculate some summaries from the current project and transaction state. The monthly revenue chart uses a fixed series in `flowdeskData.ts`. CSV export builds a file in the browser and downloads it without a server.

There is no separate backend request in this workflow. The `GEMINI_API_KEY` entry in `.env.example` is not currently consumed by the application code; no Gemini-powered feature is implemented in this version.

## Run locally

### Requirements

- Node.js and npm

### Start the development server

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (the development server is configured for port `3000`).

### Create a production build

```bash
npm run build
npm run preview
```

Vite writes the deployable static site to `dist/`. `npm run lint` runs TypeScript's no-emit check.

## Project structure

```text
src/
  App.tsx                    Application state, navigation, persistence, and actions
  main.tsx                   React entry point
  index.css                  Global styles and design tokens
  assets/images/             Local profile images
  components/                Dashboard sections, forms, navigation, charts, and shared UI
  data/flowdeskData.ts       Type definitions and initial demo records
  hooks/useGsapTransition.ts GSAP transitions for pages and modals
index.html                   HTML shell and page metadata
vite.config.ts               Vite, React, Tailwind, and asset-copy configuration
```

## Current limitations and work still needed

The following are not implemented yet and would be needed before treating this as a multi-user production application:

- Backend API and database for shared, durable records, plus migrations and backup/recovery.
- Sign-in, user accounts, roles, permissions, and server-side validation.
- Real project, client, team, and invoice relationships and integrity rules (the current views use independent demo records).
- Live financial data and analytics. Revenue history is sample data; there is no payment processor, accounting integration, or forecasting service.
- Email invitations or notifications. Adding a team member currently changes only local demo data.
- Automated tests and a CI workflow.
- Production deployment configuration and environment-specific monitoring.

The current UI also uses a fixed demo user and bundled sample data. Do not enter confidential or real customer information: browser storage is not an access-controlled database.
