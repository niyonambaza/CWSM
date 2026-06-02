const express = require('express');
const router = express.Router();
const db = require('../config/db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// Daily report - PlateNumber, PackageName, PackageDescription, AmountPaid, PaymentDate
router.get('/daily', auth, async (req, res) => {
  const { date } = req.query;
  try {
    let query = `
      SELECT sp.PlateNumber, p.PackageName, p.PackageDescription,
             pay.AmountPaid, pay.PaymentDate,
             c.DriverName, c.CarType, c.CarSize, c.PhoneNumber,
             sp.ServiceDate, sp.RecordNumber
      FROM Payment pay
      JOIN ServicePackage sp ON pay.RecordNumber = sp.RecordNumber
      JOIN Car c ON sp.PlateNumber = c.PlateNumber
      JOIN Package p ON sp.PackageNumber = p.PackageNumber
    `;
    const params = [];
    if (date) {
      query += ' WHERE pay.PaymentDate = ?';
      params.push(date);
    }
    query += ' ORDER BY pay.PaymentDate DESC, pay.PaymentNumber DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Summary stats
router.get('/summary', auth, async (req, res) => {
  try {
    const [[{ totalCars }]] = await db.query('SELECT COUNT(*) as totalCars FROM Car');
    const [[{ totalPackages }]] = await db.query('SELECT COUNT(*) as totalPackages FROM Package');
    const [[{ totalRecords }]] = await db.query('SELECT COUNT(*) as totalRecords FROM ServicePackage');
    const [[{ totalRevenue }]] = await db.query('SELECT COALESCE(SUM(AmountPaid),0) as totalRevenue FROM Payment');
    const [[{ todayRevenue }]] = await db.query(
      'SELECT COALESCE(SUM(AmountPaid),0) as todayRevenue FROM Payment WHERE PaymentDate = CURDATE()'
    );
    res.json({ totalCars, totalPackages, totalRecords, totalRevenue, todayRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
