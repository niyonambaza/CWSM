const express = require('express');
const router = express.Router();
const db = require('../config/db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// Get all cars
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Car');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single car
router.get('/:plateNumber', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Car WHERE PlateNumber = ?', [req.params.plateNumber]);
    if (rows.length === 0) return res.status(404).json({ message: 'Car not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create car
router.post('/', auth, async (req, res) => {
  const { PlateNumber, CarType, CarSize, DriverName, PhoneNumber } = req.body;
  if (!PlateNumber || !CarType || !CarSize || !DriverName || !PhoneNumber)
    return res.status(400).json({ message: 'All fields are required' });
  try {
    await db.query(
      'INSERT INTO Car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber) VALUES (?, ?, ?, ?, ?)',
      [PlateNumber, CarType, CarSize, DriverName, PhoneNumber]
    );
    res.status(201).json({ message: 'Car registered successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Plate number already exists' });
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
