// backend/db.js
const mysql = require('mysql2');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',              // your MySQL username
  password: '051003',   // your MySQL password
  database: 'tripdb'          // your database name
});

module.exports = db;
