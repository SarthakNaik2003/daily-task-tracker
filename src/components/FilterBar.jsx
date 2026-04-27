/**
 * FilterBar — Date range, category, status, and fuzzy search filters
 * @param {{ filters: object, onFilterChange: Function }} props
 */
import { useState, useEffect, useRef } from 'react';
import { CATEGORIES, getCategoryColor } from './CategoryTag';

const STATUSES = ['Todo', 'In Progress', 'Done'];

export default function FilterBar({ filters, onFilterChange }) {
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [showCategories, setShowCategories] = useState(false);
  const catRef = useRef(null);
  const debounceRef = useRef(null);

  /* Debounced search */
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onFilterChange({ ...filters, search: searchInput });
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [searchInput]);

  /* Click outside to close category dropdown */
  useEffect(() => {
    const handler = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setShowCategories(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleCategory = (cat) => {
    const current = filters.categories || [];
    const next = current.includes(cat) ? current.filter(c => c !== cat) : [...current, cat];
    onFilterChange({ ...filters, categories: next });
  };

  const clearAll = () => {
    setSearchInput('');
    onFilterChange({ dateFrom: '', dateTo: '', categories: [], status: '', search: '' });
  };

  const hasFilters = filters.dateFrom || filters.dateTo || (filters.categories && filters.categories.length > 0) || filters.status || filters.search;

  const inputClass = 'rounded-lg border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 px-3 py-2 text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 dark:placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-150';

  return (
    <div className="sticky top-0 z-30 bg-surface-50/80 dark:bg-surface-950/80 backdrop-blur-lg border-b border-surface-200 dark:border-surface-800 py-3 px-1">
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="search-tasks"
            type="text"
            placeholder="Search tasks & notes..."
            className={`${inputClass} pl-10 w-full`}
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            aria-label="Search tasks"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-700"
              aria-label="Clear search"
            >
              <svg className="w-3.5 h-3.5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>

        {/* Date From */}
        <div className="flex items-center gap-2">
          <label htmlFor="date-from" className="text-xs font-medium text-surface-500 dark:text-surface-400 whitespace-nowrap">From</label>
          <input id="date-from" type="date" className={`${inputClass} w-[140px]`} value={filters.dateFrom || ''} onChange={e => onFilterChange({ ...filters, dateFrom: e.target.value })} />
        </div>

        {/* Date To */}
        <div className="flex items-center gap-2">
          <label htmlFor="date-to" className="text-xs font-medium text-surface-500 dark:text-surface-400 whitespace-nowrap">To</label>
          <input id="date-to" type="date" className={`${inputClass} w-[140px]`} value={filters.dateTo || ''} onChange={e => onFilterChange({ ...filters, dateTo: e.target.value })} />
        </div>

        {/* Category multi-select */}
        <div className="relative" ref={catRef}>
          <button
            id="category-filter"
            onClick={() => setShowCategories(!showCategories)}
            className={`${inputClass} flex items-center gap-2 cursor-pointer min-w-[130px]`}
            aria-label="Filter by category"
          >
            <span className="text-surface-500 dark:text-surface-400">
              {filters.categories && filters.categories.length > 0
                ? `${filters.categories.length} selected`
                : 'Category'}
            </span>
            <svg className={`w-4 h-4 text-surface-400 transition-transform ${showCategories ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showCategories && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl shadow-xl dark:shadow-black/40 py-1.5 z-40 animate-fade-in">
              {CATEGORIES.map(cat => {
                const colors = getCategoryColor(cat);
                const checked = (filters.categories || []).includes(cat);
                return (
                  <label key={cat} className="flex items-center gap-2.5 px-3 py-2 hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(cat)}
                      className="rounded border-surface-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className={`w-2 h-2 rounded-full ${colors.dot}`} />
                    <span className="text-sm text-surface-700 dark:text-surface-200">{cat}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Status */}
        <select
          id="status-filter"
          className={`${inputClass} min-w-[120px]`}
          value={filters.status || ''}
          onChange={e => onFilterChange({ ...filters, status: e.target.value })}
          aria-label="Filter by status"
        >
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* Clear */}
        {hasFilters && (
          <button
            onClick={clearAll}
            id="clear-filters"
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            aria-label="Clear all filters"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
