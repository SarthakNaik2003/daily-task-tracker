/**
 * TaskTable — Sortable, filterable task list with inline actions
 * @param {{ tasks: Array, onEdit: Function, onDelete: Function, searchTerm: string }} props
 */
import { useState } from 'react';
import CategoryTag from './CategoryTag';
import { formatDisplayDate, formatDisplayTime } from '../utils/dateUtils';

const STATUS_COLORS = {
  'Todo': 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-300',
  'In Progress': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Done': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
};

function HighlightText({ text, highlight }) {
  if (!highlight || !text) return <>{text}</>;
  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = String(text).split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part)
          ? <mark key={i} className="bg-yellow-200 dark:bg-yellow-700/60 rounded px-0.5">{part}</mark>
          : part
      )}
    </>
  );
}

export default function TaskTable({ tasks, onEdit, onDelete, searchTerm }) {
  const [sortField, setSortField] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sorted = [...tasks].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (sortField === 'effortHours') { aVal = Number(aVal); bVal = Number(bVal); }
    else { aVal = String(aVal || '').toLowerCase(); bVal = String(bVal || '').toLowerCase(); }
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ field }) => (
    <span className="inline-flex ml-1">
      {sortField === field ? (
        <svg className={`w-3.5 h-3.5 transition-transform ${sortDir === 'desc' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      )}
    </span>
  );

  const thClass = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 cursor-pointer select-none hover:text-surface-700 dark:hover:text-surface-200 transition-colors';

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in">
        <div className="w-24 h-24 mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30 flex items-center justify-center">
          <svg className="w-12 h-12 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-surface-700 dark:text-surface-200 mb-2">No tasks yet</h3>
        <p className="text-sm text-surface-500 dark:text-surface-400 text-center max-w-xs">
          Click the + button to add your first task and start tracking your productivity.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-surface-200 dark:border-surface-700/50 animate-fade-in">
      <table className="w-full min-w-[800px]">
        <thead>
          <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700/50">
            <th className={thClass} onClick={() => handleSort('date')}>Date <SortIcon field="date" /></th>
            <th className={thClass} onClick={() => handleSort('taskName')}>Task <SortIcon field="taskName" /></th>
            <th className={`${thClass} cursor-default`}>Category</th>
            <th className={`${thClass} cursor-default`}>Time</th>
            <th className={thClass} onClick={() => handleSort('effortHours')}>Hours <SortIcon field="effortHours" /></th>
            <th className={`${thClass} cursor-default`}>Status</th>
            <th className={`${thClass} cursor-default hidden lg:table-cell`}>Notes</th>
            <th className={`${thClass} cursor-default text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
          {sorted.map((task) => (
            <tr key={task.id} className="bg-white dark:bg-surface-900 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors group">
              <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-300 whitespace-nowrap">
                {formatDisplayDate(task.date)}
              </td>
              <td className="px-4 py-3 text-sm font-medium text-surface-900 dark:text-surface-100 max-w-[200px]">
                <HighlightText text={task.taskName} highlight={searchTerm} />
              </td>
              <td className="px-4 py-3"><CategoryTag category={task.category} /></td>
              <td className="px-4 py-3 text-sm text-surface-500 dark:text-surface-400 whitespace-nowrap">
                {formatDisplayTime(task.startTime)} — {formatDisplayTime(task.endTime)}
              </td>
              <td className="px-4 py-3 text-sm font-semibold text-surface-700 dark:text-surface-200 tabular-nums">
                {Number(task.effortHours).toFixed(2)}
              </td>
              <td className="px-4 py-3">
                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[task.status] || STATUS_COLORS.Todo}`}>
                  {task.status}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-surface-500 dark:text-surface-400 max-w-[180px] truncate hidden lg:table-cell">
                <HighlightText text={task.notes} highlight={searchTerm} />
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                {deleteConfirm === task.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-xs text-red-500 mr-1">Delete?</span>
                    <button
                      onClick={() => { onDelete(task.id); setDeleteConfirm(null); }}
                      aria-label="Confirm delete"
                      className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      aria-label="Cancel delete"
                      className="p-1.5 rounded-lg bg-surface-100 dark:bg-surface-700 text-surface-500 hover:bg-surface-200 dark:hover:bg-surface-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(task)}
                      aria-label={`Edit task ${task.taskName}`}
                      className="p-1.5 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(task.id)}
                      aria-label={`Delete task ${task.taskName}`}
                      className="p-1.5 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
