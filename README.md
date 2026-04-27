# Daily Task Tracker

A beautiful, full-featured daily task tracking web application built with React, Vite, and Tailwind CSS. Track your tasks, manage time, analyze productivity with weekly charts, and export/import data via Excel.

![React](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-6-purple) ![Tailwind](https://img.shields.io/badge/Tailwind-3-cyan)

## ✨ Features

- **📋 Task Management** — Add, edit, delete tasks with category, status, time tracking
- **📊 Weekly Chart** — Visual bar chart showing daily effort hours (Mon–Sun)
- **🔍 Smart Filters** — Date range, category, status, and fuzzy search with highlighting
- **📈 Summary Stats** — Today's metrics + filtered totals
- **📥 Excel Import** — Import tasks from `.xlsx` files with validation
- **📤 Excel Export** — Export filtered view with auto-width columns and frozen headers
- **🌗 Dark Mode** — System-aware dark/light toggle with smooth transitions
- **💾 Offline-First** — All data stored in `localStorage`, no backend needed
- **📱 Responsive** — Works on mobile (375px) through desktop (1280px+)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Setup

```bash
# Clone the repo
git clone <your-repo-url>
cd task-tracker

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will open at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## 🌐 Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Vercel auto-detects Vite — settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**

The included `vercel.json` handles SPA routing automatically.

## 📁 Project Structure

```
src/
  App.jsx               — Root layout, filter state, toast system
  main.jsx              — Entry point
  index.css             — Tailwind directives
  components/
    TaskForm.jsx        — Add/edit task modal with validation
    TaskTable.jsx       — Sortable table with search highlighting
    FilterBar.jsx       — Date range, category, status, search filters
    SummaryStats.jsx    — Today's cards + filtered footer stats
    WeeklyChart.jsx     — Recharts bar chart with week navigation
    ExportButton.jsx    — Export to .xlsx
    ImportButton.jsx    — Import from .xlsx
    CategoryTag.jsx     — Colored category pill badge
    DarkModeToggle.jsx  — Sun/moon theme toggle
  hooks/
    useTasks.js         — Task CRUD + localStorage sync
    useTheme.js         — Dark mode preference management
  utils/
    excelUtils.js       — SheetJS export/import logic
    dateUtils.js        — Date formatting helpers
```

## 📝 Data Model

```json
{
  "id": "uuid",
  "taskName": "string",
  "date": "YYYY-MM-DD",
  "startTime": "HH:MM",
  "endTime": "HH:MM",
  "effortHours": 1.5,
  "category": "Work | Personal | Learning | Meeting | Other",
  "status": "Todo | In Progress | Done",
  "notes": "string",
  "createdAt": "ISO timestamp"
}
```

## 📄 License

MIT
