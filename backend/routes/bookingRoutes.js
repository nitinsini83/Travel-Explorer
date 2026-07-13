const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

router.get('/search-hotels', bookingController.searchHotels);
router.get('/search-restaurants', bookingController.searchRestaurants);
router.get('/search-attractions', bookingController.searchAttractions);
router.get('/hotel/:id', bookingController.getHotelDetails);
router.get('/hotel/:id/photos', bookingController.getHotelPhotos);

router.post('/create', auth, bookingController.createBooking);
router.get('/user', auth, bookingController.getUserBookings);
router.delete('/:id', auth, bookingController.deleteBooking);

module.exports = router;
