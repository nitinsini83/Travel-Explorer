const express = require('express');
const router = express.Router();
const Place = require('../models/Place');
const placesController = require('../controllers/placesController');

// Google Places proxy routes
router.get('/autocomplete', placesController.autocomplete);
router.get('/geocode', placesController.geocode);
router.get('/search', placesController.searchNearby);
router.get('/details', placesController.getDetails);
router.get('/photo', placesController.getPhoto);

// Get all places
router.get('/', async (req, res) => {
    try {
        const places = await Place.find().sort({ createdAt: -1 });
        res.status(200).json(places);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get place by name
router.get('/by-name', async (req, res) => {
    try {
        const { name } = req.query;
        if (!name) return res.status(400).json({ error: 'Name is required' });
        
        const place = await Place.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (!place) return res.status(404).json({ error: 'Place not found' });
        res.status(200).json(place);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get a specific place by ID
router.get('/:id', async (req, res) => {
    try {
        const place = await Place.findById(req.params.id);
        if (!place) return res.status(404).json({ error: 'Place not found' });
        res.status(200).json(place);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
