# PDF Report Generator

A small Node.js reporting pipeline that turns SQLite order data into a real PDF report.

The project demonstrates the complete flow:

**SQL aggregation → HTML rendering → PDF generation → file storage → API delivery**

## Tech Stack

* Node.js
* Express
* SQLite (`node:sqlite`)
* Playwright + Chromium
* Git

## Dataset

The project uses a small shop dataset containing **200 seeded orders**.

Each order has:

* Customer
* Product
* Amount
* Creation date

The report includes:

* Total orders
* Total revenue
* Top 5 products by revenue
* Orders per day for the last 7 days

## Setup

Install dependencies:

```bash
npm install
npx playwright install chromium
```

Seed the database:

```bash
npm run seed
```

Start the API:

```bash
npm start
```

The server runs at:

```text
http://localhost:3000
```

## API

### Health Check

```http
GET /health
```

Returns:

```json
{
  "status": "ok"
}
```

### Generate Report

```http
POST /reports
```

The endpoint runs the complete report pipeline and returns the generated report link:

```json
{
  "id": 1,
  "file": "/reports/1/file"
}
```

### Get Report

```http
GET /reports/:id
```

Returns the report metadata and download link.

### Download Report

```http
GET /reports/:id/file
```

Serves the generated PDF directly from disk.

## Aggregation SQL

The report data is generated using SQL aggregation:

```sql
SELECT COUNT(*) AS totalOrders,
       COALESCE(SUM(amount), 0) AS totalRevenue
FROM orders;
```

```sql
SELECT product,
       SUM(amount) AS revenue
FROM orders
GROUP BY product
ORDER BY revenue DESC
LIMIT 5;
```

```sql
SELECT DATE(created_at) AS created_at,
       COUNT(*) AS orders
FROM orders
WHERE created_at >= datetime('now', '-6 days')
GROUP BY DATE(created_at)
ORDER BY created_at DESC;
```

## Idempotency

The API prevents duplicate reports from being generated on the same day. Repeated requests return the existing report with `200 OK` instead of creating another PDF.

To explicitly generate a new report:

```json
{
  "force": true
}
```

This protects against accidental duplicate requests, such as a user clicking **Generate Report** multiple times.

A real-world example is preventing duplicate invoices, emails, or payment operations from being created or sent because of retries or double-clicks.

## Why Generate PDFs Inside the Request?

For this assignment, report generation intentionally runs directly inside the API request.

For larger reports or higher traffic, this work would be moved to a background job so the HTTP request does not remain open while the PDF is being generated.

## Output

Generated PDFs are stored locally in:

```text
reports/
```

The database stores the path to each generated PDF, while the API returns a link to the file rather than passing the PDF bytes through the JSON response.

## License

Built as part of the FlyRank Backend Track internship.
