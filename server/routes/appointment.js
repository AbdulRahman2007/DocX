const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Appointment = require('../models/Appointment');

// book appointment
router.post('/book', auth, async (req, res) => {
  try {
    const { doctorId, date, paymentDue } = req.body;
    const appointment = new Appointment({ patient: req.user._id, doctor: doctorId, date, paymentDue: paymentDue || 0 });
    await appointment.save();
    res.json({ msg: 'Appointment booked', appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// get due payment
router.post('/duepayment', auth, async (req, res) => {
  const { appointmentId } = req.body;
  const appt = await Appointment.findById(appointmentId);
  if (!appt) return res.status(404).json({ msg: 'Appointment not found' });
  res.json({ paymentDue: appt.paymentDue - appt.paymentMade });
});

// make payment
router.post('/duepayment/makepayment', auth, async (req, res) => {
  const { appointmentId, amount } = req.body;
  const appt = await Appointment.findById(appointmentId);
  if (!appt) return res.status(404).json({ msg: 'Appointment not found' });
  appt.paymentMade = (appt.paymentMade || 0) + Number(amount || 0);
  await appt.save();
  res.json({ msg: 'Payment recorded', appointment: appt });
});

// cancel appointment
router.post('/cancel', auth, async (req, res) => {
  const { appointmentId } = req.body;
  const appt = await Appointment.findById(appointmentId);
  if (!appt) return res.status(404).json({ msg: 'Appointment not found' });
  appt.status = 'cancelled';
  await appt.save();
  res.json({ msg: 'Appointment cancelled', appointment: appt });
});

module.exports = router;
