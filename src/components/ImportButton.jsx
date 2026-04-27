/**
 * ImportButton — Import tasks from .xlsx file
 * @param {{ onImport: Function, onToast: Function }} props
 */
import { useRef } from 'react';
import { importTasksFromExcel } from '../utils/excelUtils';

export default function ImportButton({ onImport, onToast }) {
  const inputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { tasks, skipped } = await importTasksFromExcel(file);
      if (tasks.length > 0) {
        onImport(tasks);
        let msg = `Imported ${tasks.length} task${tasks.length !== 1 ? 's' : ''} successfully`;
        if (skipped > 0) msg += ` (${skipped} rows skipped)`;
        onToast(msg, 'success');
      } else {
        onToast('No valid tasks found in file', 'error');
      }
    } catch (err) {
      console.error('Import error:', err);
      onToast('Failed to import file. Please check the format.', 'error');
    }

    /* Reset file input */
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileChange}
        className="hidden"
        id="import-file-input"
        aria-label="Import Excel file"
      />
      <button
        onClick={() => inputRef.current?.click()}
        id="import-button"
        aria-label="Import tasks from Excel"
        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-surface-700 dark:text-surface-200 bg-white dark:bg-surface-800 border border-surface-300 dark:border-surface-600 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-700 hover:border-surface-400 dark:hover:border-surface-500 transition-all duration-150 shadow-sm"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        Import Excel
      </button>
    </>
  );
}
