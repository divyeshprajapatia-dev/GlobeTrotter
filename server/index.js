const express = require('express');
const cors = require('cors');
const prisma = require('./db')
require('dotenv').config();



const app = express();
app.use(cors());
app.use(express.json());

//Auth 
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const tripRoutes = require('./routes/trips')
app.use('/api/trips', tripRoutes)

const profileRoutes = require('./routes/profile');
app.use('/api/profile', profileRoutes);


app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', message: 'GlobeTrotter Relational DB Active' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
