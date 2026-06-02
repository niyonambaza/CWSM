const express = require('express');
const router = express.Router();
const db = require('../config/db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// Get all payments with joins
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT pay.PaymentNumber, pay.AmountPaid, pay.PaymentDate, pay.RecordNumber,
             sp.ServiceDate, sp.PlateNumber,
             c.DriverName, c.PhoneNumber,
             p.PackageName, p.PackageDescription, p.PackagePrice
      FROM Payment pay
      JOIN ServicePackage sp ON pay.RecordNumber = sp.RecordNumber
      JOIN Car c ON sp.PlateNumber = c.PlateNumber
      JOIN Package p ON sp.PackageNumber = p.PackageNumber
      ORDER BY pay.PaymentNumber DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get payment by RecordNumber (for bill)
router.get('/bill/:recordNumber', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT pay.PaymentNumber, pay.AmountPaid, pay.PaymentDate,
             sp.RecordNumber, sp.ServiceDate, sp.PlateNumber,
             c.DriverName, c.CarType, c.CarSize, c.PhoneNumber,
             p.PackageName, p.PackageDescription, p.PackagePrice
      FROM Payment pay
      JOIN ServicePackage sp ON pay.RecordNumber = sp.RecordNumber
      JOIN Car c ON sp.PlateNumber = c.PlateNumber
      JOIN Package p ON sp.PackageNumber = p.PackageNumber
      WHERE sp.RecordNumber = ?
    `, [req.params.recordNumber]);
    if (rows.length === 0) return res.status(404).json({ message: 'No payment found for this record' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create payment
router.post('/', auth, async (req, res) => {
  const { AmountPaid, PaymentDate, RecordNumber } = req.body;
  if (!AmountPaid || !PaymentDate || !RecordNumber)
    return res.status(400).json({ message: 'All fields are required' });
  try {
    const [result] = await db.query(
      'INSERT INTO Payment (AmountPaid, PaymentDate, RecordNumber) VALUES (?, ?, ?)',
      [AmountPaid, PaymentDate, RecordNumber]
    );
    res.status(201).json({ message: 'Payment recorded', PaymentNumber: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
