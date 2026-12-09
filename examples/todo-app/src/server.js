// A tiny todo server: serves the page and keeps the todos in memory.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3100;
let todos = [];
let nextId = 1;

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data ? JSON.parse(data) : {}));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const match = url.pathname.match(/^\/api\/todos\/(\d+)$/);

  if (url.pathname === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
  }
  if (url.pathname === '/api/todos' && req.method === 'GET') return send(res, 200, todos);
  if (url.pathname === '/api/todos' && req.method === 'POST') {
    const { title } = await readJson(req);
    if (!title || !title.trim()) return send(res, 400, { error: 'title is required' });
    const todo = { id: nextId++, title: title.trim(), done: false };
    todos.push(todo);
    return send(res, 201, todo);
  }
  if (match && req.method === 'PATCH') {
    const todo = todos.find((t) => t.id === Number(match[1]));
    if (!todo) return send(res, 404, { error: 'not found' });
    const { done } = await readJson(req);
    todo.done = Boolean(done);
    return send(res, 200, todo);
  }
  if (match && req.method === 'DELETE') {
    todos = todos.filter((t) => t.id !== Number(match[1]));
    return send(res, 204);
  }
  // Test support: empty the list.
  if (url.pathname === '/api/reset' && req.method === 'POST') {
    todos = [];
    nextId = 1;
    return send(res, 204);
  }
  send(res, 404, { error: 'not found' });
});

server.listen(PORT, () => console.log(`todo app on http://localhost:${PORT}`));
