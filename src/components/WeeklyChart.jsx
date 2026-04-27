/**
 * WeeklyChart — Bar chart of daily effort hours for current week
 * @param {{ tasks: Array, onDayClick: Function }} props
 */
import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getWeekDates, getDayName, formatDate } from '../utils/dateUtils';

export default function WeeklyChart({ tasks, onDayClick }) {
  const [collapsed, setCollapsed] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  const referenceDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekDates = useMemo(() => getWeekDates(referenceDate), [referenceDate]);

  const chartData = useMemo(() => {
    return weekDates.map(d => {
      const dateStr = formatDate(d);
      const dayTasks = tasks.filter(t => t.date === dateStr);
      const hours = dayTasks.reduce((sum, t) => sum + (Number(t.effortHours) || 0), 0);
      return {
        day: getDayName(d),
        date: dateStr,
        hours: Math.round(hours * 100) / 100,
      };
    });
  }, [weekDates, tasks]);

  const weekLabel = useMemo(() => {
    const start = weekDates[0];
    const end = weekDates[6];
    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(start)} — ${fmt(end)}`;
  }, [weekDates]);

  const maxHours = Math.max(...chartData.map(d => d.hours), 1);

  return (
    <div className="rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700/50 overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100 dark:border-surface-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand chart' : 'Collapse chart'}
            className="p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            <svg className={`w-5 h-5 text-surface-400 transition-transform duration-200 ${collapsed ? '-rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div>
            <h3 className="text-sm font-semibold text-surface-900 dark:text-white">Weekly Effort</h3>
            <p className="text-xs text-surface-500 dark:text-surface-400">{weekLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekOffset(prev => prev - 1)}
            aria-label="Previous week"
            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            <svg className="w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-2.5 py-1 text-xs font-medium text-surface-500 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => setWeekOffset(prev => prev + 1)}
            aria-label="Next week"
            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            <svg className="w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Chart */}
      {!collapsed && (
        <div className="px-4 py-5">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                domain={[0, Math.ceil(maxHours * 1.2)]}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(99,102,241,0.08)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-lg shadow-lg px-3 py-2">
                      <p className="text-xs text-surface-500">{d.date}</p>
                      <p className="text-sm font-semibold text-surface-900 dark:text-white">{d.hours} hours</p>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="hours"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={(data) => onDayClick && onDayClick(data.date)}
                maxBarSize={48}
              >
                {chartData.map((entry, index) => {
                  const today = formatDate(new Date());
                  const isToday = entry.date === today;
                  return (
                    <Cell
                      key={index}
                      fill={isToday ? '#6366f1' : entry.hours > 0 ? '#14b8a6' : '#e2e8f0'}
                      className="transition-all duration-200 hover:opacity-80"
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-center text-surface-400 dark:text-surface-500 mt-1">Click a bar to filter by that day</p>
        </div>
      )}
    </div>
  );
}
