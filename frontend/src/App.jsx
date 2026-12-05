import { useEffect, useMemo, useState } from 'react';

const API = '/api';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || 'Something went wrong.');
    }
    return response.status === 204 ? null : response.json();
  }

  async function loadTodos() {
    try {
      setError('');
      setTodos(await request('/todos'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTodos(); }, []);

  async function addTodo(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    try {
      const created = await request('/todos', {
        method: 'POST',
        body: JSON.stringify({ title: cleanTitle })
      });
      setTodos((current) => [created, ...current]);
      setTitle('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTodo(todo) {
    try {
      const updated = await request(`/todos/${todo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !todo.completed })
      });
      setTodos((current) => current.map((item) => item.id === todo.id ? updated : item));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTodo(id) {
    try {
      await request(`/todos/${id}`, { method: 'DELETE' });
      setTodos((current) => current.filter((todo) => todo.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const visibleTodos = useMemo(() => todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  }), [todos, filter]);

  const remaining = todos.filter((todo) => !todo.completed).length;
  const completed = todos.length - remaining;

  return (
    <main className="page">
      <section className="app-shell">
        <header className="header">
          <div>
            <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
            <h1>Daily tasks<span>.</span></h1>
            <p className="subtitle">A little progress each day adds up.</p>
          </div>
          <div className="date-chip">{new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</div>
        </header>

        <section className="stats" aria-label="Task summary">
          <div className="stat"><strong>{todos.length}</strong><span>Total tasks</span></div>
          <div className="stat"><strong>{remaining}</strong><span>To do</span></div>
          <div className="stat"><strong>{completed}</strong><span>Completed</span></div>
        </section>

        <form className="add-form" onSubmit={addTodo}>
          <label className="sr-only" htmlFor="new-task">Add a task</label>
          <input id="new-task" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} placeholder="What needs to get done?" />
          <button type="submit" disabled={!title.trim()}>Add task <span aria-hidden="true">＋</span></button>
        </form>

        {error && <div className="error" role="alert">{error}</div>}

        <div className="list-heading">
          <h2>Your list</h2>
          <div className="filters" aria-label="Filter tasks">
            {['all', 'active', 'completed'].map((value) => (
              <button key={value} type="button" className={filter === value ? 'filter active' : 'filter'} onClick={() => setFilter(value)}>
                {value[0].toUpperCase() + value.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? <p className="message">Loading your tasks…</p> : visibleTodos.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">✓</div>
            <h3>{todos.length === 0 ? 'A fresh start' : 'Nothing here yet'}</h3>
            <p>{todos.length === 0 ? 'Add your first task above and make today count.' : 'Try another filter to see your tasks.'}</p>
          </div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <li className={todo.completed ? 'todo completed' : 'todo'} key={todo.id}>
                <button className="check" type="button" aria-label={todo.completed ? `Mark ${todo.title} active` : `Complete ${todo.title}`} onClick={() => toggleTodo(todo)}>
                  {todo.completed ? '✓' : ''}
                </button>
                <span className="todo-title">{todo.title}</span>
                <button className="delete" type="button" aria-label={`Delete ${todo.title}`} onClick={() => deleteTodo(todo.id)}>ffffffff×</button>
              </li>
            ))}
          </ul>
        )}

        <footer className="footer"><span>Keep showing up.</span><span> {remaining} {remaining === 1 ? 'task' : 'tasks'} left</span></footer>
      </section>
    </main>
  );
}
