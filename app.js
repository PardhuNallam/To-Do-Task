'use strict';

import { loadTodos, saveTodos } from './storage.js';
import { debounce, generateId } from './utils.js';

class TodoApp {
  #todos = [];

  constructor() {
    // DOM refs
    this.$form = document.getElementById('todoForm');
    this.$input = document.getElementById('todoInput');
    this.$list = document.getElementById('todoList');
    this.$filters = document.querySelectorAll('.filter-btn');
    this.$clearBtn = document.getElementById('clearCompleted');
    this.$quote = document.getElementById('quote');

    // Load saved todos
    this.#todos = loadTodos();
    this.render();

    // Event bindings
    this.bindEvents();

    // Fetch quote of the day
    this.fetchQuoteOfTheDay();

    // Save todos on unload
    window.addEventListener('beforeunload', () => saveTodos(this.#todos));
  }

  bindEvents() {
    // Add todo with optional datetime-local
    this.$form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.$input.value.trim();
      if (!text) return;

      // Get datetime input if exists
      const timeInput = document.getElementById('todoTime');
      let time = timeInput?.value || null;

      this.addTodo(text, time);
      this.$input.value = '';
      if (timeInput) timeInput.value = '';
    });

    // Delegate clicks for toggle, delete, and edit time
    this.$list.addEventListener('click', (e) => {
      const { action, id } = e.target.dataset;
      if (!id) return;

      if (action === 'toggle') this.toggleTodo(id);
      else if (action === 'delete') this.deleteTodo(id);
      else if (action === 'editTime') this.editTodoTime(id);
    });

    // Filter buttons
    this.$filters.forEach((btn) =>
      btn.addEventListener('click', (e) => {
        this.$filters.forEach((b) => b.classList.remove('active'));
        e.target.classList.add('active');
        this.render();
      })
    );

    // Clear completed
    this.$clearBtn.addEventListener('click', () => {
      this.#todos = this.#todos.filter((t) => !t.completed);
      this.render();
    });
  }

  addTodo(text, dueTime = null) {
    this.#todos = [
      ...this.#todos,
      { id: generateId(), text, completed: false, dueTime }
    ];
    this.render();
  }

  toggleTodo(id) {
    this.#todos = this.#todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    this.render();
  }

  deleteTodo(id) {
    this.#todos = this.#todos.filter((todo) => todo.id !== id);
    this.render();
  }

  // Edit time: prompt user for new datetime-local string
  editTodoTime(id) {
    const todo = this.#todos.find((t) => t.id === id);
    if (!todo) return;

    const newTime = prompt(
      'Edit due time (YYYY-MM-DDTHH:mm), or leave empty to remove:',
      todo.dueTime || ''
    );

    // Validate datetime-local format or empty
    if (newTime === null) return; // cancelled
    if (newTime.trim() === '') {
      // Remove due time
      todo.dueTime = null;
    } else {
      // Validate format roughly (simple regex)
      const validFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(newTime.trim());
      if (!validFormat) {
        alert('Invalid datetime format. Use YYYY-MM-DDTHH:mm');
        return;
      }
      todo.dueTime = newTime.trim();
    }
    this.render();
  }

  get activeFilter() {
    return (
      [...this.$filters].find((b) => b.classList.contains('active'))?.dataset
        .filter ?? 'all'
    );
  }

  get filteredTodos() {
    const { activeFilter } = this;
    switch (activeFilter) {
      case 'active':
        return this.#todos.filter((t) => !t.completed);
      case 'completed':
        return this.#todos.filter((t) => t.completed);
      default:
        return this.#todos;
    }
  }

  isExpired(dueTime) {
    if (!dueTime) return false;
    const now = new Date();
    const due = new Date(dueTime);
    return due < now;
  }

  formatDueTime(dueTime) {
    if (!dueTime) return '';
    const dt = new Date(dueTime);
    return dt.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  render = debounce(() => {
    this.$list.innerHTML = '';

    this.filteredTodos.forEach(({ id, text, completed, dueTime }) => {
      const expired = this.isExpired(dueTime);

      const li = document.createElement('li');
      li.className = 'todo-item';

      li.innerHTML = `
        <span
          class="todo-text ${completed ? 'completed' : ''}"
          data-action="toggle"
          data-id="${id}"
          role="button"
          tabindex="0"
          >${text}</span>
        <span class="due-time ${expired ? 'expired' : ''}">
          ${
            dueTime
              ? expired
                ? `Expired ⏰ ${this.formatDueTime(dueTime)}`
                : `Due: ${this.formatDueTime(dueTime)}`
              : ''
          }
        </span>
        <button data-action="editTime" data-id="${id}" title="Edit due time">🖊️</button>
        <button data-action="delete" data-id="${id}" aria-label="Delete task">🗑️</button>
      `;
      this.$list.appendChild(li);
    });

    saveTodos(this.#todos);
  }, 0);

  async fetchQuoteOfTheDay() {
    try {
      const res = await fetch('https://api.quotable.io/random');
      const { content, author } = await res.json();
      this.$quote.textContent = `“${content}” — ${author}`;
    } catch {
      this.$quote.textContent = 'Stay focused and keep shipping! 🚀';
    }
  }
}

// Initialize app
(() => new TodoApp())();

// Dark mode toggle
(() => {
  const darkModeToggle = document.getElementById('darkModeToggle');
  if (!darkModeToggle) return;

  darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    if (document.body.classList.contains('dark')) {
      darkModeToggle.textContent = '☀️';
    } else {
      darkModeToggle.textContent = '🌙';
    }
  });
})();
