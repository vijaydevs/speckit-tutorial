const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const PORT = 3000;
const HOST = '127.0.0.1';
const TASKS_FILE = path.join(__dirname, 'data', 'tasks.json');

// --- Data layer helpers ---

async function readTasks() {
  try {
    const raw = await fs.readFile(TASKS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

// --- Response helper ---

function sendJSON(res, statusCode, body) {
  const json = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(json),
    'Access-Control-Allow-Origin': `http://${HOST}:${PORT}`,
  });
  res.end(json);
}

// --- Static file serving ---

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
};

async function serveStatic(res, filePath) {
  try {
    const content = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

// --- Request body parser ---

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

// --- Route handlers ---

async function handleGetTasks(res) {
  const tasks = await readTasks();
  tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  sendJSON(res, 200, { success: true, data: tasks, error: null });
}

async function handleCreateTask(req, res) {
  const body = await readBody(req);
  const title = (body.title || '').trim();
  const description = (body.description || '').trim();

  if (!title) {
    return sendJSON(res, 400, { success: false, data: null, error: 'Title is required' });
  }
  if (title.length > 200) {
    return sendJSON(res, 400, { success: false, data: null, error: 'Title must be 200 characters or fewer' });
  }
  if (description.length > 1000) {
    return sendJSON(res, 400, { success: false, data: null, error: 'Description must be 1000 characters or fewer' });
  }

  const task = {
    id: crypto.randomUUID(),
    title,
    description,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  const tasks = await readTasks();
  tasks.unshift(task);
  await writeTasks(tasks);
  sendJSON(res, 201, { success: true, data: task, error: null });
}

async function handleToggleTask(res, id) {
  const tasks = await readTasks();
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) {
    return sendJSON(res, 404, { success: false, data: null, error: 'Task not found' });
  }
  tasks[index].completed = !tasks[index].completed;
  await writeTasks(tasks);
  sendJSON(res, 200, { success: true, data: tasks[index], error: null });
}

async function handleDeleteTask(res, id) {
  const tasks = await readTasks();
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) {
    return sendJSON(res, 404, { success: false, data: null, error: 'Task not found' });
  }
  tasks.splice(index, 1);
  await writeTasks(tasks);
  sendJSON(res, 200, { success: true, data: null, error: null });
}

// --- Main router ---

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  try {
    // Static files
    if (method === 'GET' && url === '/') {
      return await serveStatic(res, path.join(__dirname, 'index.html'));
    }
    if (method === 'GET' && url === '/styles.css') {
      return await serveStatic(res, path.join(__dirname, 'styles.css'));
    }
    if (method === 'GET' && url === '/app.js') {
      return await serveStatic(res, path.join(__dirname, 'app.js'));
    }

    // API routes
    if (method === 'GET' && url === '/api/tasks') {
      return await handleGetTasks(res);
    }
    if (method === 'POST' && url === '/api/tasks') {
      return await handleCreateTask(req, res);
    }

    const taskMatch = url.match(/^\/api\/tasks\/([^/]+)$/);
    if (taskMatch) {
      const id = taskMatch[1];
      if (method === 'PUT') return await handleToggleTask(res, id);
      if (method === 'DELETE') return await handleDeleteTask(res, id);
    }

    res.writeHead(404);
    res.end('Not found');
  } catch (err) {
    console.error(err);
    sendJSON(res, 500, { success: false, data: null, error: 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Task Manager running at http://${HOST}:${PORT}`);
});
