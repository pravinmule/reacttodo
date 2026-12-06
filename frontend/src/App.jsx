
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://13.207.54.221:5000/api/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // GET - Fetch all todos
  const fetchTodos = async () => {
    try {
      setError("");
      const response = await fetch(API_URL);

      if (!response.ok) throw new Error("Failed to fetch todos");

      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // POST - Create Todo / PUT - Update Todo
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter a todo title");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const url = editId
        ? `${API_URL}/${editId}`
        : API_URL;

      const method = editId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to save todo");
      }

      setTitle("");
      setDescription("");
      setEditId(null);

      await fetchTodos();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load todo into form for editing
  const handleEdit = (todo) => {
    setTitle(todo.title);
    setDescription(todo.description || "");
    setEditId(todo._id);
  };

  // PUT - Toggle completed status
  const handleToggle = async (todo) => {
    try {
      const response = await fetch(`${API_URL}/${todo._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      if (!response.ok) throw new Error("Unable to update todo");

      await fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE - Remove Todo
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this todo?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Unable to delete todo");

      await fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setTitle("");
    setDescription("");
  };

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>My Todo App</h1>
          <p>Manage your daily tasks easily</p>
        </header>

        <form onSubmit={handleSubmit} className="todo-form">
          <h2>{editId ? "Update Todo" : "Add New Todo"}</h2>

          <input
            type="text"
            placeholder="Enter todo title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Enter description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="form-buttons">
            <button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : editId
                ? "Update Todo"
                : "Add Todo"}
            </button>

            {editId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && <p className="error">{error}</p>}

        <section className="todo-list">
          <div className="list-header">
            <h2>My Tasks</h2>
            <span>{todos.length} Tasks</span>
          </div>

          {todos.length === 0 ? (
            <p className="empty">No todos found. Add your first task!</p>
          ) : (
            todos.map((todo) => (
              <div className="todo-card" key={todo._id}>
                <div className="todo-info">
                  <h3 className={todo.completed ? "completed" : ""}>
                    {todo.title}
                  </h3>

                  <p>{todo.description}</p>

                  <span
                    className={
                      todo.completed ? "status done" : "status pending"
                    }
                  >
                    {todo.completed ? "Completed" : "Pending"}
                  </span>
                </div>

                <div className="actions">
                  <button
                    className="complete-btn"
                    onClick={() => handleToggle(todo)}
                  >
                    {todo.completed ? "Undo" : "Complete"}
                  </button>

                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(todo)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(todo._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
