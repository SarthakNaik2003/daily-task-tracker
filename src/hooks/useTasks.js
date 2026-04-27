/**
 * useTasks.js — Task CRUD operations with localStorage persistence
 * @returns {{ tasks: Array, addTask: Function, updateTask: Function, deleteTask: Function, importTasks: Function }}
 */
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'daily_tasks_v1';

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.warn('Failed to parse tasks from localStorage, resetting.');
    return [];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks:', e);
  }
}

export default function useTasks() {
  const [tasks, setTasks] = useState(() => loadTasks());

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback((task) => {
    const newTask = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((id, updates) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const importTasks = useCallback((newTasks) => {
    setTasks(prev => {
      const existingIds = new Set(prev.map(t => t.id));
      const unique = newTasks.filter(t => !existingIds.has(t.id));
      return [...prev, ...unique];
    });
    return newTasks.length;
  }, []);

  return { tasks, addTask, updateTask, deleteTask, importTasks };
}
