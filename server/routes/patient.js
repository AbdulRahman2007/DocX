const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const Feedback = require('../models/Feedback');
const Prescription = require('../models/Prescription');

// get my appointments
router.post('/appointments', auth, async (req, res) => {
  const appts = await Appointment.find({ patient: req.user._id }).populate('doctor', 'name email');
  res.json(appts);
});

// get prescriptions for a patient (optionally by patient id)
router.post('/prescriptions', auth, async (req, res) => {
  const { patientId } = req.body;
  const pid = patientId || req.user._id;
  const pres = await Prescription.find({ patient: pid }).populate('doctor', 'name email');
  res.json(pres);
});

// write feedback
router.post('/appointments/feedbacks/write', auth, async (req, res) => {
  const { appointmentId, content, rating } = req.body;
  const fb = new Feedback({ appointment: appointmentId, author: req.user._id, content, rating });
  await fb.save();
  res.json({ msg: 'Feedback saved', feedback: fb });
});

// delete feedback
router.post('/appointments/feedbacks/delete', auth, async (req, res) => {
  const { feedbackId } = req.body;
  const fb = await Feedback.findById(feedbackId);
  if (!fb) return res.status(404).json({ msg: 'Feedback not found' });
  if (fb.author.toString() !== req.user._id.toString()) return res.status(403).json({ msg: 'Not allowed' });
  await fb.deleteOne();
  res.json({ msg: 'Feedback deleted' });
});

module.exports = router;
