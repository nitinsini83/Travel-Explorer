const express = require('express');
const router = express.Router();
const travelController = require('../controllers/travelController');
const auth = require('../middleware/auth');

router.get('/recommendations', auth, travelController.getRecommendations);
router.post('/chat', auth, travelController.chatWthAI);
router.post('/translate', auth, travelController.translate);
router.get('/places', auth, travelController.getPlaces);

module.exports = router;
