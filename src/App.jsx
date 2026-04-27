/**
 * App.jsx — Root layout with routing between views, filter state, and toast system
 */
import { useState, useMemo, useCallback, useEffect } from 'react';
import useTasks from './hooks/useTasks';
import useTheme from './hooks/useTheme';
import DarkModeToggle from './components/DarkModeToggle';
import SummaryStats from './components/SummaryStats';
import WeeklyChart from './components/WeeklyChart';
import FilterBar from './components/FilterBar';
import TaskTable from './components/TaskTable';
import TaskForm from './components/TaskForm';
import ExportButton from './components/ExportButton';
import ImportButton from './components/ImportButton';

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const colors = type === 'error'
    ? 'bg-red-600 text-white'
    : type === 'warning'
      ? 'bg-amber-500 text-white'
      : 'bg-emerald-600 text-white';

  return (
    <div className={`${colors} px-5 py-3 rounded-xl shadow-2xl text-sm font-medium flex items-center gap-3 animate-slide-up max-w-sm`}>
      {type === 'success' && (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )}
      {type === 'error' && (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )}
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="p-0.5 hover:opacity-80" aria-label="Dismiss notification">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export default function App() {
  const { tasks, addTask, updateTask, deleteTask, importTasks } = useTasks();
  const { dark, toggle: toggleTheme } = useTheme();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [toasts, setToasts] = useState([]);

  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    categories: [],
    status: '',
    search: '',
  });

  /* Toast system */
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  /* Filtered tasks */
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (filters.dateFrom && t.date < filters.dateFrom) return false;
      if (filters.dateTo && t.date > filters.dateTo) return false;
      if (filters.categories.length > 0 && !filters.categories.includes(t.category)) return false;
      if (filters.status && t.status !== filters.status) return false;
      if (filters.search) {
        const term = filters.search.toLowerCase();
        const inName = (t.taskName || '').toLowerCase().includes(term);
        const inNotes = (t.notes || '').toLowerCase().includes(term);
        if (!inName && !inNotes) return false;
      }
      return true;
    });
  }, [tasks, filters]);

  /* Handlers */
  const handleAddSubmit = (formData) => {
    addTask(formData);
    setShowForm(false);
    addToast('Task added successfully');
  };

  const handleEditSubmit = (formData) => {
    if (editingTask) {
      updateTask(editingTask.id, formData);
      setEditingTask(null);
      addToast('Task updated successfully');
    }
  };

  const handleDelete = (id) => {
    deleteTask(id);
    addToast('Task deleted', 'warning');
  };

  const handleImport = (importedTasks) => {
    importTasks(importedTasks);
  };

  const handleDayClick = (dateStr) => {
    setFilters(prev => ({ ...prev, dateFrom: dateStr, dateTo: dateStr }));
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white/80 dark:bg-surface-900/80 backdrop-blur-lg border-b border-surface-200 dark:border-surface-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-surface-900 dark:text-white tracking-tight">Task Tracker</h1>
                <p className="text-xs text-surface-500 dark:text-surface-400 -mt-0.5 hidden sm:block">Daily productivity dashboard</p>
              </div>
            </div>
            <DarkModeToggle dark={dark} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24">
        {/* Today's Summary */}
        <SummaryStats tasks={tasks} filteredTasks={filteredTasks} variant="today" />

        {/* Weekly Chart */}
        <WeeklyChart tasks={tasks} onDayClick={handleDayClick} />

        {/* Filter Bar */}
        <FilterBar filters={filters} onFilterChange={setFilters} />

        {/* Action Bar */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-surface-500 dark:text-surface-400">
            {filteredTasks.length === tasks.length
              ? <span>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
              : <span>{filteredTasks.length} of {tasks.length} tasks</span>
            }
          </p>
          <div className="flex items-center gap-2">
            <ImportButton onImport={handleImport} onToast={addToast} />
            <ExportButton tasks={filteredTasks.length > 0 ? filteredTasks : tasks} />
          </div>
        </div>

        {/* Task Table */}
        <TaskTable
          tasks={filteredTasks}
          onEdit={(task) => setEditingTask(task)}
          onDelete={handleDelete}
          searchTerm={filters.search}
        />

        {/* Footer Summary */}
        {filteredTasks.length > 0 && (
          <SummaryStats tasks={tasks} filteredTasks={filteredTasks} variant="footer" />
        )}
      </main>

      {/* Floating Add Button */}
      <button
        onClick={() => setShowForm(true)}
        id="add-task-button"
        aria-label="Add new task"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-xl shadow-primary-500/30 hover:shadow-primary-500/50 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center z-50 group"
      >
        <svg className="w-7 h-7 group-hover:rotate-90 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          onSubmit={handleAddSubmit}
          onClose={() => setShowForm(false)}
        />
      )}
      {editingTask && (
        <TaskForm
          task={editingTask}
          onSubmit={handleEditSubmit}
          onClose={() => setEditingTask(null)}
        />
      )}

      {/* Toast Container */}
      <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-2">
        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
        ))}
      </div>
    </div>
  );
}
