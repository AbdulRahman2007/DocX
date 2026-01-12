require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/appointment', require('./routes/appointment'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/generate', require('./routes/generate'));
app.use('/api/patient', require('./routes/patient'));
app.use('/api/staff', require('./routes/staff'));

app.get('/', (req, res) => res.send('Medcare API is running'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
