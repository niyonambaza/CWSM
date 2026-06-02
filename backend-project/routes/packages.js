const express = require('express');
const router = express.Router();
const db = require('../config/db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// Get all packages
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Package');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single package
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Package WHERE PackageNumber = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Package not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create package
router.post('/', auth, async (req, res) => {
  const { PackageName, PackageDescription, PackagePrice } = req.body;
  if (!PackageName || !PackagePrice)
    return res.status(400).json({ message: 'PackageName and PackagePrice are required' });
  try {
    const [result] = await db.query(
      'INSERT INTO Package (PackageName, PackageDescription, PackagePrice) VALUES (?, ?, ?)',
      [PackageName, PackageDescription, PackagePrice]
    );
    res.status(201).json({ message: 'Package created successfully', PackageNumber: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
