const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');

const generateAccessToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '15m' });
};

const generateRefreshToken = (user) => {
  const token = jwt.sign({ id: user._id }, process.env.REFRESH_SECRET || 'refreshsecret', { expiresIn: '7d' });
  return token;
};

// signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ msg: 'Missing fields' });
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    user = new User({ name, email, password: hashed, role: role || 'patient', verified: role === 'patient' ? true : false });
    await user.save();
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const rt = new RefreshToken({ token: refreshToken, user: user._id });
    await rt.save();
    res.json({ accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email, role: user.role, verified: user.verified } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// signin
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Missing fields' });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const rt = new RefreshToken({ token: refreshToken, user: user._id });
    await rt.save();
    res.json({ accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email, role: user.role, verified: user.verified } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ msg: 'No refresh token provided' });
    const stored = await RefreshToken.findOne({ token: refreshToken });
    if (!stored) return res.status(401).json({ msg: 'Invalid refresh token' });
    try {
      const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET || 'refreshsecret');
      const user = await User.findById(payload.id);
      if (!user) return res.status(401).json({ msg: 'Invalid token user' });
      const accessToken = generateAccessToken(user);
      res.json({ accessToken });
    } catch (err) {
      await RefreshToken.deleteOne({ token: refreshToken });
      return res.status(401).json({ msg: 'Refresh token expired' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// logout
router.delete('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await RefreshToken.deleteOne({ token: refreshToken });
    return res.json({ msg: 'Logged out' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
