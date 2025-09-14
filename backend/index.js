// backend/index.js
const express = require('express');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const db = require('./db');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your_secret_key'; // for token generation

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, '../'))); // points to project root

// --- Multer storage ---
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/profile'),
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});

const tripStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/trips'),
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});

const uploadProfile = multer({ storage: profileStorage });
const uploadTrip = multer({ storage: tripStorage });

// --- Middleware to authenticate JWT ---
function authenticate(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.id;
    next();
  });
}

// --- Signup ---
app.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'All fields required' });

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'User registered successfully' });
    });
  });
});

// --- Login ---
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'All fields required' });

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(400).json({ error: 'Invalid email or password' });

    const user = results[0];

    try {
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ error: 'Invalid email or password' });

      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
      res.json({ token, userId: user.id });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error during login' });
    }
  });
});

// --- Update Profile ---
app.post('/profile', authenticate, uploadProfile.single('userPhoto'), (req, res) => {
  const { userName, userPhone, userAdhar } = req.body;
  const photoPath = req.file ? req.file.path.replace(/\\/g, '/') : null;

  db.query(
    'UPDATE users SET name=?, phone=?, adhar=?, profile_photo=? WHERE id=?',
    [userName, userPhone, userAdhar, photoPath, req.userId],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // Send back the updated photo path
      res.json({ message: 'Profile updated successfully', profile_photo: photoPath });
    }
  );
});

// --- Add Trip ---
app.post('/trips', authenticate, uploadTrip.array('tripPhoto', 5), (req, res) => {
  const { fromPlace, toPlace, travelMode, tripDetails } = req.body;
  const photos = req.files ? req.files.map(f => f.path.replace(/\\/g, '/')) : [];

  db.query(
    'INSERT INTO trips (user_id, from_place, to_place, travel_mode, trip_details, trip_photos) VALUES (?, ?, ?, ?, ?, ?)',
    [req.userId, fromPlace, toPlace, travelMode, tripDetails, JSON.stringify(photos)],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Trip added successfully' });
    }
  );
});

// --- Get Trips ---
app.get('/trips', authenticate, (req, res) => {
  db.query('SELECT * FROM trips WHERE user_id = ?', [req.userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
