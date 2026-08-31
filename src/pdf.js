const { chromium } = require("playwright");
const db = require("./db");
const { getReportData } = require("./report-data");

async function generatePdf(outputPath) {
  const reportData = getReportData();

  const allOrders = db
    .prepare(`
      SELECT id, customer, product, amount, created_at
      FROM orders
      ORDER BY created_at DESC
    `)
    .all();

  const topProductsRows = reportData.topProducts
    .map(
      (item) => `
        <tr>
          <td>${item.product}</td>
          <td>${item.revenue}</td>
        </tr>
      `
    )
    .join("");

  const ordersPerDayRows = reportData.ordersPerDay
    .map(
      (item) => `
        <tr>
          <td>${item.created_at}</td>
          <td>${item.orders}</td>
        </tr>
      `
    )
    .join("");

  const allOrdersRows = allOrders
    .map(
      (order) => `
        <tr>
          <td>${order.id}</td>
          <td>${order.customer}</td>
          <td>${order.product}</td>
          <td>${order.amount}</td>
          <td>${order.created_at}</td>
        </tr>
      `
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 30px;
          }

          h1 {
            margin-bottom: 5px;
          }

          .summary {
            margin: 20px 0;
          }

          .summary p {
            font-size: 18px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }

          th,
          td {
            border: 1px solid #ccc;
            padding: 8px;
            text-align: left;
          }

          th {
            background: #eee;
          }

          thead {
            display: table-header-group;
          }

          tr {
            break-inside: avoid;
          }

          @media print {
            tr {
              break-inside: avoid;
            }
          }
        </style>
      </head>

      <body>
        <h1>Sales Report</h1>
        <p>Generated on: ${new Date().toLocaleDateString()}</p>

        <div class="summary">
          <p><strong>Total Orders:</strong> ${reportData.totalOrders}</p>
          <p><strong>Total Revenue:</strong> $${reportData.totalRevenue}</p>
        </div>

        <h2>Top 5 Products by Revenue</h2>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Revenue</th>
            </tr>
          </thead>

          <tbody>
            ${topProductsRows}
          </tbody>
        </table>

        <h2>Orders Per Day (Last 7 Days)</h2>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Orders</th>
            </tr>
          </thead>

          <tbody>
            ${ordersPerDayRows}
          </tbody>
        </table>

        <h2>All Orders</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Amount</th>
              <th>Created At</th>
            </tr>
          </thead>

          <tbody>
            ${allOrdersRows}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.setContent(html);

  await page.pdf({
    path: outputPath,
    format: "A4",
    printBackground: true
  });

  await browser.close();

  console.log(`PDF generated: ${outputPath}`);
}

module.exports = { generatePdf };