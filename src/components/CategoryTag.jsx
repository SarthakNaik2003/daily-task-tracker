/**
 * CategoryTag — Colored pill badge for task categories
 * @param {{ category: string, size?: 'sm' | 'md' }} props
 */

const CATEGORY_COLORS = {
  Work: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-700 dark:text-blue-300', dot: 'bg-blue-500' },
  Personal: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
  Learning: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-700 dark:text-purple-300', dot: 'bg-purple-500' },
  Meeting: { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  Other: { bg: 'bg-gray-100 dark:bg-gray-800/60', text: 'text-gray-700 dark:text-gray-300', dot: 'bg-gray-500' },
};

export const CATEGORIES = ['Work', 'Personal', 'Learning', 'Meeting', 'Other'];

export function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
}

export default function CategoryTag({ category, size = 'sm' }) {
  const colors = getCategoryColor(category);
  const sizeClasses = size === 'md'
    ? 'px-3 py-1.5 text-sm'
    : 'px-2 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${colors.bg} ${colors.text} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
      {category}
    </span>
  );
}
