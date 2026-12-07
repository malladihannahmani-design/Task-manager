const STORAGE_KEY = 'task-manager.tasks.v1';

const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const list = document.querySelector('#task-list');
const count = document.querySelector('#task-count');
const emptyState = document.querySelector('#empty-state');

// Load the saved list once when the page starts.
let tasks = loadTasks();
renderTasks();

form.addEventListener('submit', (event) => {
  event.preventDefault(); // Keep the browser from reloading the page.
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({ id: createId(), text, completed: false });
  saveTasks();
  renderTasks();
  form.reset();
  input.focus();
});

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved)
      ? saved.filter((task) => task && typeof task.id === 'string' && typeof task.text === 'string' && typeof task.completed === 'boolean')
      : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderTasks() {
  list.replaceChildren();

  for (const task of tasks) {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' completed' : ''}`;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'check-button';
    toggle.setAttribute('aria-label', task.completed ? `Mark ${task.text} as incomplete` : `Mark ${task.text} as complete`);
    toggle.setAttribute('aria-pressed', String(task.completed));
    toggle.textContent = task.completed ? '✓' : '';
    toggle.addEventListener('click', () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    const label = document.createElement('span');
    label.className = 'task-text';
    label.textContent = task.text;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${task.text}`);
    remove.addEventListener('click', () => {
      tasks = tasks.filter((savedTask) => savedTask.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(toggle, label, remove);
    list.append(item);
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;
  emptyState.hidden = tasks.length > 0;
}
