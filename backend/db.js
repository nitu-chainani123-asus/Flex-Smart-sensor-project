
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const mysql = require("mysql2");

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
});

if (!process.env.DB_USER || !process.env.DB_NAME) {
  console.error("Database configuration is incomplete. Check backend/.env");
} else {
  db.connect((err) => {
    if (err) {
      console.error("MySQL connection failed:", err.message);
      return;
    }

    console.log("SmartFlex MySQL database connected!");
  });
}

module.exports = db;
