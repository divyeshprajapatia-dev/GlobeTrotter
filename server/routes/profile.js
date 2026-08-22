const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, username: true, email: true, firstName: true, lastName: true, phone: true, city: true, country: true, photoUrl: true, createdAt: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch profile', error: err.message });
  }
});

router.patch('/', auth, async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        firstName: req.body.firstName ?? undefined,
        lastName: req.body.lastName ?? undefined,
        phone: req.body.phone ?? undefined,
        city: req.body.city ?? undefined,
        country: req.body.country ?? undefined,
        photoUrl: req.body.photoUrl ?? undefined
      },
      select: { id: true, username: true, email: true, firstName: true, lastName: true, phone: true, city: true, country: true, photoUrl: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Could not update profile', error: err.message });
  }
});

module.exports = router;
