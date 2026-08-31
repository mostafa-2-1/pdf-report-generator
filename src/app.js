const express = require("express");
const path = require("path");

const db = require("./db");
const { generatePdf } = require("./pdf");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/reports", async (req, res) => {
  try {
    const idempotencyKey = req.get("Idempotency-Key");

    if (!idempotencyKey) {
      return res.status(400).json({
        error: "Idempotency-Key header is required"
      });
    }

    const existingReport = db
      .prepare(`
        SELECT id
        FROM reports
        WHERE idempotency_key = ?
      `)
      .get(idempotencyKey);

    if (existingReport) {
      return res.status(200).json({
        id: existingReport.id,
        file: `/reports/${existingReport.id}/file`
      });
    }

    const createdAt = new Date().toISOString();

    const result = db
      .prepare(`
        INSERT INTO reports (path, created_at, idempotency_key)
        VALUES (?, ?, ?)
      `)
      .run("", createdAt, idempotencyKey);

    const reportId = Number(result.lastInsertRowid);

    const filePath = path.join(
      process.cwd(),
      "reports",
      `${reportId}.pdf`
    );

    await generatePdf(filePath);

    db.prepare(`
      UPDATE reports
      SET path = ?
      WHERE id = ?
    `).run(filePath, reportId);

    res.status(201).json({
      id: reportId,
      file: `/reports/${reportId}/file`
    });
  } catch (error) {
    console.error("Failed to generate report:", error);

    res.status(500).json({
      error: "Failed to generate report"
    });
  }
});

app.get("/reports/:id", (req, res) => {
  const report = db
    .prepare(`
      SELECT id, path, created_at
      FROM reports
      WHERE id = ?
    `)
    .get(req.params.id);

  if (!report) {
    return res.status(404).json({
      error: "Report not found"
    });
  }

  res.json({
    ...report,
    file: `/reports/${report.id}/file`
  });
});

app.get("/reports/:id/file", (req, res) => {
  const report = db
    .prepare(`
      SELECT path
      FROM reports
      WHERE id = ?
    `)
    .get(req.params.id);

  if (!report) {
    return res.status(404).json({
      error: "Report not found"
    });
  }

  res.sendFile(path.resolve(report.path));
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});