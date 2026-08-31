const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync("report.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT NOT NULL,
    product TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

const columns = db
  .prepare("PRAGMA table_info(reports)")
  .all();

const hasIdempotencyKey = columns.some(
  (column) => column.name === "idempotency_key"
);

if (!hasIdempotencyKey) {
  db.exec(`
    ALTER TABLE reports
    ADD COLUMN idempotency_key TEXT
  `);

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_idempotency_key
    ON reports(idempotency_key)
  `);
}

module.exports = db;