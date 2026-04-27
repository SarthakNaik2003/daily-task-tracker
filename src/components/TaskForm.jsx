/**
 * TaskForm — Modal form for adding/editing tasks
 * @param {{ task?: object, onSubmit: Function, onClose: Function }} props
 */
import { useState, useEffect, useRef } from 'react';
import { getToday, calcEffortHours } from '../utils/dateUtils';
import { CATEGORIES, getCategoryColor } from './CategoryTag';

const STATUSES = ['Todo', 'In Progress', 'Done'];

export default function TaskForm({ task, onSubmit, onClose }) {
  const isEdit = Boolean(task);
  const nameRef = useRef(null);

  const [form, setForm] = useState({
    taskName: '',
    date: getToday(),
    startTime: '09:00',
    endTime: '10:00',
    effortHours: 1,
    category: 'Work',
    status: 'Todo',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (task) {
      setForm({
        taskName: task.taskName || '',
        date: task.date || getToday(),
        startTime: task.startTime || '09:00',
        endTime: task.endTime || '10:00',
        effortHours: task.effortHours || 1,
        category: task.category || 'Work',
        status: task.status || 'Todo',
        notes: task.notes || '',
      });
    }
  }, [task]);

  useEffect(() => {
    nameRef.current?.focus();
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleChange = (field, value) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      if ((field === 'startTime' || field === 'endTime') && next.startTime && next.endTime) {
        const calc = calcEffortHours(next.startTime, next.endTime);
        if (calc > 0) next.effortHours = calc;
      }
      return next;
    });
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!form.taskName.trim()) errs.taskName = 'Task name is required';
    if (form.startTime && form.endTime && form.startTime >= form.endTime) {
      errs.endTime = 'End time must be after start time';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      effortHours: Number(Number(form.effortHours).toFixed(2)),
    });
  };

  const inputClass = 'w-full rounded-lg border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 px-3 py-2.5 text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 dark:placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-150';
  const labelClass = 'block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5';
  const errorClass = 'text-xs text-red-500 mt-1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit task' : 'Add new task'}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white dark:bg-surface-900 rounded-2xl shadow-2xl dark:shadow-black/50 animate-scale-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200 dark:border-surface-700">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-white">
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            <svg className="w-5 h-5 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Task Name */}
          <div>
            <label htmlFor="taskName" className={labelClass}>Task Name *</label>
            <input ref={nameRef} id="taskName" type="text" className={`${inputClass} ${errors.taskName ? 'ring-2 ring-red-400 border-red-400' : ''}`} placeholder="What are you working on?" value={form.taskName} onChange={e => handleChange('taskName', e.target.value)} />
            {errors.taskName && <p className={errorClass}>{errors.taskName}</p>}
          </div>

          {/* Date + Category row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="taskDate" className={labelClass}>Date</label>
              <input id="taskDate" type="date" className={inputClass} value={form.date} onChange={e => handleChange('date', e.target.value)} />
            </div>
            <div>
              <label htmlFor="taskCategory" className={labelClass}>Category</label>
              <select id="taskCategory" className={inputClass} value={form.category} onChange={e => handleChange('category', e.target.value)}>
                {CATEGORIES.map(c => {
                  const colors = getCategoryColor(c);
                  return <option key={c} value={c}>{c}</option>;
                })}
              </select>
            </div>
          </div>

          {/* Time row */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="startTime" className={labelClass}>Start Time</label>
              <input id="startTime" type="time" className={inputClass} value={form.startTime} onChange={e => handleChange('startTime', e.target.value)} />
            </div>
            <div>
              <label htmlFor="endTime" className={labelClass}>End Time</label>
              <input id="endTime" type="time" className={`${inputClass} ${errors.endTime ? 'ring-2 ring-red-400 border-red-400' : ''}`} value={form.endTime} onChange={e => handleChange('endTime', e.target.value)} />
              {errors.endTime && <p className={errorClass}>{errors.endTime}</p>}
            </div>
            <div>
              <label htmlFor="effortHours" className={labelClass}>Effort (hrs)</label>
              <input id="effortHours" type="number" step="0.25" min="0" max="24" className={inputClass} value={form.effortHours} onChange={e => handleChange('effortHours', e.target.value)} />
            </div>
          </div>

          {/* Status */}
          <div>
            <label htmlFor="taskStatus" className={labelClass}>Status</label>
            <select id="taskStatus" className={inputClass} value={form.status} onChange={e => handleChange('status', e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="taskNotes" className={labelClass}>Notes</label>
            <textarea id="taskNotes" rows={3} className={`${inputClass} resize-none`} placeholder="Optional notes..." value={form.notes} onChange={e => handleChange('notes', e.target.value)} />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" id="submit-task" className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 rounded-lg shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all duration-200 active:scale-[0.98]">
              {isEdit ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
