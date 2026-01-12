const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const Appointment = require('../models/Appointment');
const Feedback = require('../models/Feedback');
const Prescription = require('../models/Prescription');

const uploadDir = path.join(__dirname, '..', 'uploads');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// get doctor's appointments
router.post('/appointments', auth, async (req, res) => {
  const appts = await Appointment.find({ doctor: req.user._id }).populate('patient', 'name email');
  res.json(appts);
});

// upload prescription (file)
router.post('/prescription/upload', auth, upload.single('file'), async (req, res) => {
  const { patientId, notes } = req.body;
  if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });
  const pres = new Prescription({ doctor: req.user._id, patient: patientId, file: `/uploads/${req.file.filename}`, notes });
  await pres.save();
  res.json({ msg: 'Prescription uploaded', prescription: pres });
});

// get feedbacks related to doctor's appointments
router.post('/appointments/feedbacks', auth, async (req, res) => {
  const { doctorId } = req.body;
  const did = doctorId || req.user._id;
  const appts = await Appointment.find({ doctor: did }).select('_id');
  const ids = appts.map(a => a._id);
  const feedbacks = await Feedback.find({ appointment: { $in: ids } }).populate('author', 'name');
  res.json(feedbacks);
});

module.exports = router;
