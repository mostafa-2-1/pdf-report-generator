const db = require("./db");

const customers = [
  "Alice",
  "Bob",
  "Charlie",
  "David",
  "Emma",
  "Frank",
  "Grace",
  "Hassan"
];

const products = [
  "Laptop",
  "Keyboard",
  "Mouse",
  "Monitor",
  "Headphones",
  "Webcam"
];

db.exec("DELETE FROM orders");

const insertOrder = db.prepare(`
  INSERT INTO orders (customer, product, amount, created_at)
  VALUES (?, ?, ?, ?)
`);

for (let i = 0; i < 200; i++) {
  const customer =
    customers[Math.floor(Math.random() * customers.length)];

  const product =
    products[Math.floor(Math.random() * products.length)];

  const amount =
    Math.floor(Math.random() * (200 - 5 + 1)) + 5;

  const daysAgo =
    Math.floor(Math.random() * 30);

  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  const createdAt = date.toISOString().split("T")[0];

  insertOrder.run(
    customer,
    product,
    amount,
    createdAt
  );
}

const result = db.prepare(
  "SELECT COUNT(*) AS count FROM orders"
).get();

console.log(`Seeded ${result.count} orders.`);

db.close();