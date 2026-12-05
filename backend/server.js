const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'todos.json');

app.use(cors());
app.use(express.json());

async function readTodos() {
  try {
    const contents = await fs.readFile(DATA_FILE, 'utf8');
    const todos = JSON.parse(contents);
    return Array.isArray(todos) ? todos : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeTodos(todos) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(todos, null, 2));
  await fs.rename(tempFile, DATA_FILE);
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/todos', async (_req, res, next) => {
  try {
    const todos = await readTodos();
    todos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(todos);
  } catch (error) {
    next(error);
  }
});

app.post('/api/todos', async (req, res, next) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    if (!title) return res.status(400).json({ error: 'Todo title is required.' });
    if (title.length > 160) return res.status(400).json({ error: 'Title must be 160 characters or fewer.' });

    const todos = await readTodos();
    const todo = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: new Date().toISOString()
    };
    todos.push(todo);
    await writeTodos(todos);
    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
});

app.patch('/api/todos/:id', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const index = todos.findIndex((todo) => todo.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found.' });

    if (typeof req.body.title === 'string') {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ error: 'Todo title cannot be empty.' });
      if (title.length > 160) return res.status(400).json({ error: 'Title must be 160 characters or fewer.' });
      todos[index].title = title;
    }
    if (typeof req.body.completed === 'boolean') {
      todos[index].completed = req.body.completed;
    }

    await writeTodos(todos);
    res.json(todos[index]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const remaining = todos.filter((todo) => todo.id !== req.params.id);
    if (remaining.length === todos.length) return res.status(404).json({ error: 'Todo not found.' });
    await writeTodos(remaining);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Todo API listening on port ${PORT}`);
});
