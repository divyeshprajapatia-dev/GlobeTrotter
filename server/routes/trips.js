const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

const serializeTrip = (trip) => ({
  ...trip,
  stops: (trip.stops || []).map(stop => ({ ...stop, sectionBudget: stop.stopBudget }))
});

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
    res.json(trips.map(serializeTrip));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 2. Get single trip details by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const trip = await prisma.trip.findFirst({
      where: { id: req.params.id, userId: req.user.userId },
      include: {
        stops: {
          include: { activities: true },
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.json(serializeTrip(trip));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Public, read-only itinerary used by the share page.
router.get('/public/:id', async (req, res) => {
  try {
    const trip = await prisma.trip.findFirst({
      where: { id: req.params.id, isPublic: true },
      include: { stops: { include: { activities: true }, orderBy: { createdAt: 'asc' } }, user: { select: { firstName: true, username: true } } }
    });
    if (!trip) return res.status(404).json({ message: 'This trip is private or no longer available' });
    res.json(serializeTrip(trip));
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
              stopBudget: totalBudget ? parseFloat(totalBudget) : 0.0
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

    res.status(201).json(serializeTrip(trip));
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
        stopBudget: sectionBudget ? parseFloat(sectionBudget) : 0.0
      }
    });

    res.status(201).json(stop);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Replace the full itinerary in one operation, avoiding duplicated stops on every save.
router.put('/:tripId/itinerary', auth, async (req, res) => {
  try {
    const trip = await prisma.trip.findFirst({ where: { id: req.params.tripId, userId: req.user.userId } });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    const stops = Array.isArray(req.body.stops) ? req.body.stops : [];
    const normalizedStops = stops.filter(stop => stop.cityName?.trim()).map(stop => ({
      cityName: stop.cityName.trim(),
      country: (stop.country || 'Global').trim(),
      startDate: stop.startDate ? new Date(stop.startDate) : null,
      endDate: stop.endDate ? new Date(stop.endDate) : null,
      stopBudget: Number(stop.sectionBudget) || 0,
      activities: { create: (stop.activities || []).filter(activity => activity.name?.trim()).map(activity => ({
        name: activity.name.trim(),
        category: activity.category || 'OTHER',
        cost: Number(activity.cost) || 0,
        durationHours: Number(activity.durationHours) || 1,
        dayNumber: Number(activity.dayNumber) || 1
      })) }
    }));

    const result = await prisma.$transaction(async tx => {
      await tx.itineraryStop.deleteMany({ where: { tripId: trip.id } });
      const updated = await tx.trip.update({
        where: { id: trip.id },
        data: {
          title: req.body.title?.trim() || trip.title,
          description: req.body.description ?? trip.description,
          totalBudget: Number(req.body.totalBudget) || 0,
          isPublic: typeof req.body.isPublic === 'boolean' ? req.body.isPublic : trip.isPublic,
          stops: { create: normalizedStops }
        },
        include: { stops: { include: { activities: true }, orderBy: { createdAt: 'asc' } } }
      });
      return updated;
    });
    res.json(serializeTrip(result));
  } catch (err) {
    res.status(500).json({ message: 'Could not save itinerary', error: err.message });
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.userId } });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    const updated = await prisma.trip.update({
      where: { id: trip.id },
      data: {
        title: req.body.title?.trim() || trip.title,
        description: req.body.description ?? trip.description,
        coverImage: req.body.coverImage ?? trip.coverImage,
        totalBudget: req.body.totalBudget === undefined ? trip.totalBudget : Number(req.body.totalBudget) || 0,
        isPublic: typeof req.body.isPublic === 'boolean' ? req.body.isPublic : trip.isPublic,
        status: req.body.status || trip.status
      }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Could not update trip', error: err.message });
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
    const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.userId } });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    await prisma.trip.delete({ where: { id: trip.id } });
    res.json({ message: 'Trip deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
