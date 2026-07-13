const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { upload } = require('../config/cloudinary');

router.post('/upload', auth, upload.single('image'), contentController.uploadContent);
router.get('/feed', optionalAuth, contentController.getFeed);
router.get('/explore/highlights', optionalAuth, contentController.getExploreHighlights);
router.get('/explore/feed', optionalAuth, contentController.getExploreFeed);
router.get('/analytics', auth, contentController.getCreatorAnalytics);
router.get('/my-posts', auth, contentController.getMyPosts);
router.post('/:id/view', auth, contentController.recordView);
router.post('/:id/save', auth, contentController.toggleSavePost);
router.post('/:id/like', auth, contentController.likePost);
router.post('/:id/comment', auth, contentController.commentPost);
router.get('/:id', optionalAuth, contentController.getPostById);
router.put('/:id', auth, upload.single('image'), contentController.updatePost);
router.delete('/:id', auth, contentController.deletePost);

module.exports = router;
