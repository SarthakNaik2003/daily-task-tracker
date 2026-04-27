/**
 * SummaryStats — Today's stats (top) and filtered summary (footer)
 * @param {{ tasks: Array, filteredTasks: Array, variant: 'today' | 'footer' }} props
 */
import { getToday } from '../utils/dateUtils';

export default function SummaryStats({ tasks, filteredTasks, variant }) {
  if (variant === 'today') {
    return <TodayStats tasks={tasks} />;
  }
  return <FooterStats tasks={filteredTasks} />;
}

function TodayStats({ tasks }) {
  const today = getToday();
  const todayTasks = tasks.filter(t => t.date === today);
  const completed = todayTasks.filter(t => t.status === 'Done').length;
  const hoursLogged = todayTasks.reduce((sum, t) => sum + (Number(t.effortHours) || 0), 0);

  /* Top category today */
  const catCount = {};
  todayTasks.forEach(t => { catCount[t.category] = (catCount[t.category] || 0) + 1; });
  const topCategory = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  const cards = [
    {
      label: 'Completed Today',
      value: completed,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'from-emerald-500 to-teal-500',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      iconColor: 'text-emerald-500',
    },
    {
      label: 'Hours Today',
      value: hoursLogged.toFixed(1),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'from-blue-500 to-indigo-500',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-500',
    },
    {
      label: 'Top Category',
      value: topCategory,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
      color: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-50 dark:bg-purple-900/20',
      iconColor: 'text-purple-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up">
      {cards.map((card) => (
        <div key={card.label} className="relative overflow-hidden rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700/50 p-5 group hover:shadow-lg hover:shadow-surface-200/50 dark:hover:shadow-black/20 transition-all duration-300">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-surface-500 dark:text-surface-400">{card.label}</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1 tabular-nums">{card.value}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${card.bg}`}>
              <div className={card.iconColor}>{card.icon}</div>
            </div>
          </div>
          {/* Decorative gradient line */}
          <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${card.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
        </div>
      ))}
    </div>
  );
}

function FooterStats({ tasks }) {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'Done').length;
  const totalHours = tasks.reduce((sum, t) => sum + (Number(t.effortHours) || 0), 0);
  const avgHours = total > 0 ? totalHours / total : 0;

  const stats = [
    { label: 'Total Tasks', value: total },
    { label: 'Completed', value: done },
    { label: 'Total Hours', value: totalHours.toFixed(1) },
    { label: 'Avg Hours/Task', value: avgHours.toFixed(2) },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-4 px-6 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700/50 animate-fade-in">
      {stats.map((s, i) => (
        <div key={s.label} className="flex items-center gap-3">
          {i > 0 && <div className="w-px h-8 bg-surface-200 dark:bg-surface-700 hidden sm:block" />}
          <div className="text-center">
            <p className="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wide">{s.label}</p>
            <p className="text-xl font-bold text-surface-900 dark:text-white tabular-nums">{s.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
