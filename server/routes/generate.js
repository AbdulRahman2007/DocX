const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roles');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Feedback = require('../models/Feedback');

router.get('/stats', auth, roleCheck('admin'), async (req, res) => {
  const doctors = await User.countDocuments({ role: 'doctor' });
  const patients = await User.countDocuments({ role: 'patient' });
  const staffs = await User.countDocuments({ role: 'staff' });
  const appointments = await Appointment.countDocuments();
  const feedbacks = await Feedback.countDocuments();
  res.json({ doctors, patients, staffs, appointments, feedbacks });
});

module.exports = router;
