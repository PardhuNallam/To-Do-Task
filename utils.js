// utils.js

// Unique ID generator
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Debounce utility
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Check if datetime is expired
export function isOverdue(datetimeStr) {
  if (!datetimeStr) return false;
  const taskTime = new Date(datetimeStr);
  const now = new Date();
  return taskTime < now;
}

// Format datetime for display
export function formatTime(datetimeStr) {
  if (!datetimeStr) return '';
  const options = {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  };
  const dt = new Date(datetimeStr);
  return dt.toLocaleString(undefined, options);
}
