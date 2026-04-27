/**
 * ExportButton — Export currently filtered tasks to .xlsx
 * @param {{ tasks: Array }} props
 */
import { exportTasksToExcel } from '../utils/excelUtils';
import { formatDate } from '../utils/dateUtils';

export default function ExportButton({ tasks }) {
  const handleExport = () => {
    const filename = `tasks_export_${formatDate(new Date())}.xlsx`;
    exportTasksToExcel(tasks, filename);
  };

  return (
    <button
      onClick={handleExport}
      id="export-button"
      disabled={tasks.length === 0}
      aria-label="Export tasks to Excel"
      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-surface-700 dark:text-surface-200 bg-white dark:bg-surface-800 border border-surface-300 dark:border-surface-600 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-700 hover:border-surface-400 dark:hover:border-surface-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 shadow-sm"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Export Excel
    </button>
  );
}
