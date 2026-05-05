const API_BASE = '/api';

// --- DOM helpers ---

const taskList = () => document.getElementById('task-list');
const formError = () => document.getElementById('form-error');

function showError(message) {
  const el = formError();
  el.textContent = message;
  el.classList.remove('hidden');
}

function hideError() {
  formError().classList.add('hidden');
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// --- Render ---

function buildTaskNode(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed' : ''}`;
  li.dataset.id = task.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`);

  const body = document.createElement('div');
  body.className = 'task-body';

  const title = document.createElement('div');
  title.className = 'task-title';
  title.textContent = task.title;

  body.appendChild(title);

  if (task.description) {
    const desc = document.createElement('div');
    desc.className = 'task-description';
    desc.textContent = task.description;
    body.appendChild(desc);
  }

  const date = document.createElement('div');
  date.className = 'task-date';
  date.textContent = formatDate(task.createdAt);
  body.appendChild(date);

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'task-delete';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
  deleteBtn.textContent = '✕';

  li.appendChild(checkbox);
  li.appendChild(body);
  li.appendChild(deleteBtn);
  return li;
}

function renderTaskList(tasks) {
  const list = taskList();
  list.innerHTML = '';
  if (tasks.length === 0) {
    list.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
    return;
  }
  tasks.forEach(task => list.appendChild(buildTaskNode(task)));
}

function showEmptyIfNeeded() {
  if (taskList().querySelectorAll('.task-item').length === 0) {
    taskList().innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
  }
}

// --- API calls ---

async function loadTasks() {
  const res = await fetch(`${API_BASE}/tasks`);
  const json = await res.json();
  renderTaskList(json.data);
}

async function createTask(title, description) {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

async function toggleTask(id) {
  const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'PUT' });
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

async function deleteTask(id) {
  const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
}

// --- Event handlers ---

async function handleFormSubmit(e) {
  e.preventDefault();
  hideError();

  const titleInput = document.getElementById('title-input');
  const descInput = document.getElementById('desc-input');
  const title = titleInput.value.trim();
  const description = descInput.value.trim();

  if (!title) {
    showError('Title is required.');
    titleInput.focus();
    return;
  }

  try {
    const task = await createTask(title, description);
    const list = taskList();
    const emptyState = list.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
    list.prepend(buildTaskNode(task));
    titleInput.value = '';
    descInput.value = '';
    titleInput.focus();
  } catch (err) {
    showError(err.message);
  }
}

async function handleListClick(e) {
  const li = e.target.closest('.task-item');
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.classList.contains('task-checkbox')) {
    const prev = e.target.checked;
    try {
      await toggleTask(id);
      li.classList.toggle('completed', !prev);
    } catch {
      e.target.checked = prev;
    }
  }

  if (e.target.dataset.action === 'delete') {
    try {
      await deleteTask(id);
      li.remove();
      showEmptyIfNeeded();
    } catch (err) {
      console.error('Delete failed:', err.message);
    }
  }
}

// --- Boot ---

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('task-form').addEventListener('submit', handleFormSubmit);
  taskList().addEventListener('click', handleListClick);
  taskList().addEventListener('change', handleListClick);
  loadTasks();
});
