
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";

function App() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Communicate with the backend
    async function api(path, options = {}) {
        const response = await fetch(`${API_URL}${path}`, options);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(data?.error || "Something went wrong");
        }

        return data;
    }

    // GET: Fetch all tasks
    async function loadTasks() {
        try {
            const data = await api("/tasks");
            setTasks(data);
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadTasks();
    }, []);

    // POST: Add a new task
    async function addTask(event) {
        event.preventDefault();

        const trimmedTitle = title.trim();
        if (!trimmedTitle) return;

        try {
            await api("/tasks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ title: trimmedTitle })
            });

            setTitle("");
            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    // PUT: Mark task as complete or incomplete
    async function toggleTask(task) {
        try {
            await api(`/tasks/${task.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: task.title,
                    completed: !Boolean(task.completed)
                })
            });

            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    // PUT: Edit an existing task
    async function saveEdit(task) {
        const trimmedTitle = editTitle.trim();

        if (!trimmedTitle) return;

        try {
            await api(`/tasks/${task.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: trimmedTitle,
                    completed: Boolean(task.completed)
                })
            });

            setEditingId(null);
            setEditTitle("");
            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    // DELETE: Remove a task
    async function deleteTask(id) {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await api(`/tasks/${id}`, {
                method: "DELETE"
            });

            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    const completedCount = tasks.filter(
        task => Boolean(task.completed)
    ).length;

    return (
        <div className="app">
            <div className="container">

                <header>
                    <h1>My Task Manager</h1>
                    <p>Organize your work, one task at a time.</p>
                </header>

                <div className="stats">
                    <div className="stat-card">
                        <span>Total Tasks</span>
                        <h2>{tasks.length}</h2>
                    </div>

                    <div className="stat-card">
                        <span>Completed</span>
                        <h2>{completedCount}</h2>
                    </div>

                    <div className="stat-card">
                        <span>Pending</span>
                        <h2>{tasks.length - completedCount}</h2>
                    </div>
                </div>

                <form className="task-form" onSubmit={addTask}>
                    <input
                        type="text"
                        placeholder="Enter a new task..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />

                    <button type="submit">Add Task</button>
                </form>

                {error && (
                    <p className="error">{error}</p>
                )}

                <section className="task-section">
                    <h2>Your Tasks</h2>

                    {loading ? (
                        <p>Loading tasks...</p>
                    ) : tasks.length === 0 ? (
                        <p className="empty">No tasks yet. Add your first task!</p>
                    ) : (
                        tasks.map(task => (
                            <div className="task-item" key={task.id}>

                                <input
                                    type="checkbox"
                                    checked={Boolean(task.completed)}
                                    onChange={() => toggleTask(task)}
                                />

                                {editingId === task.id ? (
                                    <input
                                        className="edit-input"
                                        value={editTitle}
                                        onChange={(e) =>
                                            setEditTitle(e.target.value)
                                        }
                                    />
                                ) : (
                                    <span className={
                                        task.completed ? "completed" : ""
                                    }>
                                        {task.title}
                                    </span>
                                )}

                                <div className="actions">
                                    {editingId === task.id ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => saveEdit(task)}
                                            >
                                                Save
                                            </button>

                                            <button
                                                type="button"
                                                className="cancel"
                                                onClick={() => setEditingId(null)}
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(task.id);
                                                setEditTitle(task.title);
                                            }}
                                        >
                                            Edit
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        className="delete"
                                        onClick={() => deleteTask(task.id)}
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
