const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roles');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

// list unverified users (admin)
router.get('/unverified', auth, roleCheck('admin'), async (req, res) => {
  const users = await User.find({ verified: false }).select('-password');
  res.json(users);
});

// find user by email or id
router.post('/finduser', auth, async (req, res) => {
  const { email, id } = req.body;
  let user = null;
  if (email) user = await User.findOne({ email }).select('-password');
  if (!user && id) user = await User.findById(id).select('-password');
  if (!user) return res.status(404).json({ msg: 'User not found' });
  res.json(user);
});

// verify a user (admin)
router.post('/unverified/verify', auth, roleCheck('admin'), async (req, res) => {
  const { id } = req.body;
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ msg: 'User not found' });
  user.verified = true;
  await user.save();
  res.json({ msg: 'User verified' });
});

// reject user (delete) (admin)
router.delete('/unverified/reject', auth, roleCheck('admin'), async (req, res) => {
  const { id } = req.body;
  await User.findByIdAndDelete(id);
  res.json({ msg: 'User rejected/deleted' });
});

// list doctors
router.get('/doctors', auth, async (req, res) => {
  const docs = await User.find({ role: 'doctor', verified: true }).select('-password');
  res.json(docs);
});

// list staffs
router.get('/staffs', auth, async (req, res) => {
  const staffs = await User.find({ role: 'staff', verified: true }).select('-password');
  res.json(staffs);
});

// get feedbacks
router.get('/feedbacks', auth, async (req, res) => {
  const feedbacks = await Feedback.find().populate('author', 'name email').populate('appointment');
  res.json(feedbacks);
});

module.exports = router;
