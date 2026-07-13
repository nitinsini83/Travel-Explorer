const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google', authController.googleLogin);
router.get('/profile', auth, authController.getProfile);
router.put('/profile', auth, upload.single('profilePicture'), authController.updateProfile);
router.get('/user/:id', authController.getUserById);
router.post('/user/:id/follow', auth, authController.followUser);

module.exports = router;
