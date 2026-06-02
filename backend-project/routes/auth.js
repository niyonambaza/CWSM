const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');


// ========================
// LOGIN (FIXED)
// ========================
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: 'Username and password required'
    });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM Users WHERE Username = ?',
      [username]
    );

    if (!rows || rows.length === 0) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    const user = rows[0];

    // IMPORTANT FIX: ensure column name exists
    const hashedPassword = user.Password || user.password;

    const match = await bcrypt.compare(password, hashedPassword);

    if (!match) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // session store
    req.session.user = {
      id: user.UserID || user.id,
      username: user.Username || user.username
    };

    return res.json({
      message: 'Login successful',
      user: req.session.user
    });

  } catch (err) {
    return res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
});


// ========================
// LOGOUT (SAFE)
// ========================
router.post('/logout', (req, res) => {
  if (!req.session) {
    return res.json({ message: 'No session found' });
  }

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        message: 'Logout failed'
      });
    }

    res.clearCookie('connect.sid');
    return res.json({
      message: 'Logged out successfully'
    });
  });
});


// ========================
// CHECK SESSION (ME)
// ========================
router.get('/me', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({
      user: req.session.user
    });
  }

  return res.status(401).json({
    message: 'Not authenticated'
  });
});

module.exports = router;