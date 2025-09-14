const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

// Connect to your database
const db = mysql.createConnection({
  host: 'localhost',
  user: 'your_mysql_username',
  password: 'your_mysql_password',
  database: 'your_database_name'
});

db.connect(err => {
  if (err) throw err;
  console.log('Connected to DB');
});

// Example: check a user password
const emailToCheck = 'jaya@1234'; // email of the user
const inputPassword = '123456'; // password you want to verify

db.query('SELECT password FROM users WHERE email = ?', [emailToCheck], (err, results) => {
  if (err) throw err;

  if (results.length === 0) {
    console.log('User not found');
    db.end();
    return;
  }

  const hashedPassword = results[0].password;

  bcrypt.compare(inputPassword, hashedPassword, (err, isMatch) => {
    if (err) throw err;
    if (isMatch) console.log('Password is correct!');
    else console.log('Password is incorrect!');
    db.end();
  });
});
