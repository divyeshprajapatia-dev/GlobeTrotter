const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

// 1. Get all trips for logged-in user (with nested stops & activities)
router.get('/', auth, async (req, res) => {
  try {
    const trips = await prisma.trip.findMany({
      where: { userId: req.user.userId },
      include: {
        stops: {
          include: { activities: true },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 2. Get single trip details by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const trip = await prisma.trip.findUnique({
      where: { id: req.params.id },
      include: {
        stops: {
          include: { activities: true },
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.json(trip);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create a New Trip (with optional initial stop)
router.post('/', auth, async (req, res) => {
  try {
    const { title, destination, cityName, country, startDate, endDate, totalBudget, description, coverImage } = req.body;

    const targetCity = cityName || destination || 'Main Destination';
    const targetCountry = country || 'Global';

    // Parse dates safely or default to today/tomorrow
    const parsedStartDate = startDate ? new Date(startDate) : new Date();
    const parsedEndDate = endDate ? new Date(endDate) : new Date(Date.now() + 86400000);

    const trip = await prisma.trip.create({
      data: {
        title: title || `Trip to ${targetCity}`,
        description: description || '',
        coverImage: coverImage || '',
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        totalBudget: totalBudget ? parseFloat(totalBudget) : 0.0,
        userId: req.user.userId,
        stops: {
          create: [
            {
              cityName: targetCity,
              country: targetCountry,
              startDate: parsedStartDate,
              endDate: parsedEndDate,
              sectionBudget: totalBudget ? parseFloat(totalBudget) : 0.0
            }
          ]
        }
      },
      include: {
        stops: {
          include: { activities: true }
        }
      }
    });

    res.status(201).json(trip);
  } catch (err) {
    console.error('Prisma Create Trip Error:', err);
    res.status(500).json({ message: 'Failed to create trip', error: err.message });
  }
});

// 4. Add a Stop to a Trip
router.post('/:tripId/stops', auth, async (req, res) => {
  try {
    const { cityName, country, startDate, endDate, sectionBudget } = req.body;

    const stop = await prisma.itineraryStop.create({
      data: {
        tripId: req.params.tripId,
        cityName,
        country,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        sectionBudget: sectionBudget ? parseFloat(sectionBudget) : 0.0
      }
    });

    res.status(201).json(stop);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 5. Add an Activity to a Stop
router.post('/stops/:stopId/activities', auth, async (req, res) => {
  try {
    const { name, category, cost, durationHours, dayNumber } = req.body;

    const activity = await prisma.activity.create({
      data: {
        stopId: req.params.stopId,
        name,
        category: category || 'Other',
        cost: cost ? parseFloat(cost) : 0.0,
        durationHours: durationHours ? parseFloat(durationHours) : 1.0,
        dayNumber: dayNumber ? parseInt(dayNumber) : 1
      }
    });

    res.status(201).json(activity);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 6. Delete a Trip
router.delete('/:id', auth, async (req, res) => {
  try {
    await prisma.trip.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Trip deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;