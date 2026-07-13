const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// Get featured post
router.get('/featured', async (req, res) => {
    try {
        const featuredPost = await Post.findOne({ isFeatured: true }).populate('author', 'username profilePicture');
        res.status(200).json(featuredPost);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get home feed
router.get('/', async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 }).limit(10).populate('author', 'username profilePicture');
        res.status(200).json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
