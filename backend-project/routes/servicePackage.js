const express = require('express');
const router = express.Router();
const db = require('../config/db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// Get all service records with joins
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT sp.RecordNumber, sp.ServiceDate, sp.PlateNumber, sp.PackageNumber,
             c.DriverName, c.CarType, c.CarSize, c.PhoneNumber,
             p.PackageName, p.PackageDescription, p.PackagePrice
      FROM ServicePackage sp
      JOIN Car c ON sp.PlateNumber = c.PlateNumber
      JOIN Package p ON sp.PackageNumber = p.PackageNumber
      ORDER BY sp.RecordNumber DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single service record
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT sp.*, c.DriverName, c.CarType, c.CarSize, c.PhoneNumber,
             p.PackageName, p.PackageDescription, p.PackagePrice
      FROM ServicePackage sp
      JOIN Car c ON sp.PlateNumber = c.PlateNumber
      JOIN Package p ON sp.PackageNumber = p.PackageNumber
      WHERE sp.RecordNumber = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Record not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create service record
router.post('/', auth, async (req, res) => {
  const { ServiceDate, PlateNumber, PackageNumber } = req.body;
  if (!ServiceDate || !PlateNumber || !PackageNumber)
    return res.status(400).json({ message: 'All fields are required' });
  try {
    const [result] = await db.query(
      'INSERT INTO ServicePackage (ServiceDate, PlateNumber, PackageNumber) VALUES (?, ?, ?)',
      [ServiceDate, PlateNumber, PackageNumber]
    );
    res.status(201).json({ message: 'Service record created', RecordNumber: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update service record
router.put('/:id', auth, async (req, res) => {
  const { ServiceDate, PlateNumber, PackageNumber } = req.body;
  if (!ServiceDate || !PlateNumber || !PackageNumber)
    return res.status(400).json({ message: 'All fields are required' });
  try {
    const [result] = await db.query(
      'UPDATE ServicePackage SET ServiceDate=?, PlateNumber=?, PackageNumber=? WHERE RecordNumber=?',
      [ServiceDate, PlateNumber, PackageNumber, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Service record updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete service record
router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM ServicePackage WHERE RecordNumber = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Service record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
