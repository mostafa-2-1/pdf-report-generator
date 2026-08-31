const db = require("./db");

function getReportData() {
  const totalOrders = db
    .prepare(`
      SELECT COUNT(*) AS totalOrders
      FROM orders
    `)
    .get();

  const totalRevenue = db
    .prepare(`
      SELECT SUM(amount) AS totalRevenue
      FROM orders
    `)
    .get();

  const topProducts = db
    .prepare(`
      SELECT
        product,
        SUM(amount) AS revenue
      FROM orders
      GROUP BY product
      ORDER BY revenue DESC
      LIMIT 5
    `)
    .all();

  const ordersPerDay = db
    .prepare(`
      SELECT
        created_at,
        COUNT(*) AS orders
      FROM orders
      WHERE created_at >= date('now', '-6 days')
      GROUP BY created_at
      ORDER BY created_at DESC
    `)
    .all();

  return {
    totalOrders: totalOrders.totalOrders,
    totalRevenue: totalRevenue.totalRevenue,
    topProducts,
    ordersPerDay
  };
}

module.exports = { getReportData };