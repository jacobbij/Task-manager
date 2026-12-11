
const express = require("express");
const cors = require("cors");

const { db, initializeDatabase } = require("./database");

const app = express();

app.use(cors());
app.use(express.json());

// Test API
app.get("/",(req,res)=>{
    res.send("Hi i am backkk!");
});

// GET: Retrieve all tasks
app.get("/tasks", (req, res) => {
    db.all("SELECT * FROM tasks", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(rows);
    });
});

// POST: Add a new task
app.post("/tasks", (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            error: "Task title is required"
        });
    }

    db.run(
        "INSERT INTO tasks (title) VALUES (?)",
        [title.trim()],
        function (err) {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                id: this.lastID,
                title: title.trim(),
                completed: 0
            });
        }
    );
});

// PUT: Update a task
app.put("/tasks/:id", (req, res) => {
    const { title, completed } = req.body;
    const id = req.params.id;

    if (!title || !title.trim() ||
        typeof completed !== "boolean") {
        return res.status(400).json({
            error: "Valid title and completed status are required"
        });
    }

    db.run(
        "UPDATE tasks SET title = ?, completed = ? WHERE id = ?",
        [title.trim(), completed ? 1 : 0, id],
        function (err) {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Task not found"
                });
            }

            res.json({
                message: "Task updated successfully"
            });
        }
    );
});

// DELETE: Delete a task
app.delete("/tasks/:id", (req, res) => {
    const id = req.params.id;

    db.run(
        "DELETE FROM tasks WHERE id = ?",
        [id],
        function (err) {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Task not found"
                });
            }

            res.json({
                message: "Task deleted successfully"
            });
        }
    );
});

// Start server after database initialization
const PORT = 5000;

initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database initialization failed:", err);
        process.exit(1);
    });
