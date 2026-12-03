const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');
const { requireTenant } = require('../middleware/tenant');

// trips has no organization_id column of its own — it only has
// user_id. So to keep orgs isolated, every query joins through
// users and filters by u.organization_id = req.organizationId.
router.get('/', verifyToken, requireTenant, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*
       FROM trips t
       JOIN users u ON u.id = t.user_id
       WHERE u.organization_id = ?
       ORDER BY t.created_at DESC`,
      [req.organizationId]
    );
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
    // user_id is always the logged-in user's own id — never trust a
    // user_id passed in the body, that would let one org write trips
    // under another org's user.
    const [result] = await pool.query(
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