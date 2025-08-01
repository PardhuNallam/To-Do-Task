// storage.js

const STORAGE_KEY = 'todo-list-v2';

// Save todos to localStorage
export function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// Load todos from localStorage
export function loadTodos() {
  const stored = localStorage.getItem(STORAGE_KEY);
  try {
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}
