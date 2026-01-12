const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roles');
const User = require('../models/User');

// find patient by email or id (staff)
router.post('/find/patient', auth, roleCheck(['staff','admin']), async (req, res) => {
  const { email, id } = req.body;
  let user = null;
  if (email) user = await User.findOne({ email, role: 'patient' }).select('-password');
  if (!user && id) user = await User.findOne({ _id: id, role: 'patient' }).select('-password');
  if (!user) return res.status(404).json({ msg: 'Patient not found' });
  res.json(user);
});

module.exports = router;
