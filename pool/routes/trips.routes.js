const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { requireTenant } = require('../middleware/tenant');

// req.db is already the caller's own tenant database — no
// organization_id filter needed, the database itself is the boundary.
router.get('/', verifyToken, requireTenant, async (req, res) => {
  try {
    const [rows] = await req.db.query('SELECT * FROM trips ORDER BY created_at DESC');
    return res.status(200).json({ success: true, trips: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/', verifyToken, requireTenant, async (req, res) => {
  try {
    const { destination, startDate, endDate, price } = req.body;
    if (!destination || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Destination, start date and end date are required' });
    }
    const [result] = await req.db.query(
      'INSERT INTO trips (user_id, destination, start_date, end_date, price) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, destination, startDate, endDate, price || 0]
    );
    return res.status(201).json({ success: true, tripId: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
