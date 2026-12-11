
const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./tasks.db", (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Connected to SQLite database!");
    }
});

function initializeDatabase() {
    return new Promise((resolve, reject) => {
        db.run(
            `CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                completed INTEGER DEFAULT 0
            )`,
            (err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log("Tasks table created!");
                    resolve();
                }
            }
        );
    });
}

module.exports = { db, initializeDatabase };
