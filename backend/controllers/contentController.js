const Post = require('../models/Post');
const Place = require('../models/Place');
const User = require('../models/User');
const {
  authorLookupStages,
  buildExploreMatch,
  enrichExplorePost
} = require('./exploreHelpers');

const EARNINGS_PER_LIKE = 1; // ₹1
const EARNINGS_PER_VIEW = 0.1; // ₹10 per 100 views

exports.uploadContent = async (req, res) => {
    try {
        const { title, caption, tags } = req.body;
        const location = String(req.body.location || req.body.placeName || '').trim();

        let imageUrl = '';
        let isVideo = false;
        let cloudinaryPublicId = '';
        if (req.file) {
            imageUrl = req.file.path; // Set by multer-storage-cloudinary
            isVideo = req.file.mimetype?.startsWith('video/');
            cloudinaryPublicId = req.file.filename || '';
        } else if (req.body.imageUrl) {
            imageUrl = req.body.imageUrl; // Fallback to provided URL
            isVideo = /\.(mp4|mov|webm|mkv)(\?|$)/i.test(imageUrl);
        }

        if (!imageUrl) return res.status(400).json({ error: 'Image or video is required' });
        if (!location) return res.status(400).json({ error: 'Location / place name is required' });

        let parsedTags = [];
        if (tags) {
            parsedTags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
        }

        const newPost = new Post({
            author: req.user.id,
            title,
            location,
            imageUrl,
            cloudinaryPublicId,
            isVideo,
            caption,
            tags: parsedTags
        });

        const savedPost = await newPost.save();

        // Auto Place Collection System (group by place name)
        if (location) {
            const locName = location;
            let place = await Place.findOne({ name: { $regex: new RegExp(`^${locName}$`, 'i') } });
            if (place) {
                // If place exists, add image to gallery if not already there
                if (!place.images.includes(imageUrl)) {
                    place.images.push(imageUrl);
                    await place.save();
                }
            } else {
                // If place does not exist, create a new one
                place = new Place({
                    name: locName,
                    description: caption || `Explore the beautiful sights of ${locName}. Discover amazing experiences and scenic views in this destination.`,
                    location: locName,
                    images: [imageUrl],
                    createdBy: req.user.id
                });
                await place.save();
            }
        }

        res.status(201).json(savedPost);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updatePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        if (post.author.toString() !== req.user.id.toString()) {
            return res.status(403).json({ error: 'Not allowed' });
        }

        const { title, location, caption, tags } = req.body;

        if (typeof title === 'string') post.title = title;
        if (typeof location === 'string' && location.trim()) post.location = location;
        if (typeof caption === 'string') post.caption = caption;

        if (tags != null) {
            const parsedTags = Array.isArray(tags) ? tags : String(tags).split(',').map((t) => t.trim());
            post.tags = parsedTags.filter(Boolean);
        }

        // Optional media replace
        if (req.file) {
            post.imageUrl = req.file.path;
            post.isVideo = req.file.mimetype?.startsWith('video/');
            post.cloudinaryPublicId = req.file.filename || '';
        } else if (req.body.imageUrl) {
            post.imageUrl = req.body.imageUrl;
            post.isVideo = /\.(mp4|mov|webm|mkv)(\?|$)/i.test(post.imageUrl);
            post.cloudinaryPublicId = '';
        }

        await post.save();
        res.status(200).json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        if (post.author.toString() !== req.user.id.toString()) {
            return res.status(403).json({ error: 'Not allowed' });
        }

        await Post.deleteOne({ _id: post._id });
        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getFeed = async (req, res) => {
    try {
        const { search, userId, saved } = req.query;
        let query = {};
        
        if (userId) {
            query.author = userId;
        }

        if (saved === 'true' && req.user) {
            query.savedBy = req.user.id;
        }

        if (search) {
            const regex = new RegExp(search, 'i');
            query.$or = [
                { location: regex },
                { title: regex },
                { tags: regex },
                { caption: regex }
            ];
        }

        const posts = await Post.find(query)
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('author', 'username profilePicture');

        res.status(200).json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getExploreHighlights = async (req, res) => {
    try {
        const { search, userId } = req.query;
        const match = buildExploreMatch(search, userId);
        const uid = req.user?.id;

        const trendingRaw = await Post.aggregate([
            { $match: match },
            {
                $addFields: {
                    engagementScore: {
                        $add: [
                            { $multiply: [{ $size: { $ifNull: ['$likes', []] } }, 2] },
                            { $ifNull: ['$views', 0] }
                        ]
                    }
                }
            },
            { $sort: { engagementScore: -1, createdAt: -1 } },
            { $limit: 8 },
            ...authorLookupStages()
        ]);

        const latestRaw = await Post.find(match)
            .sort({ createdAt: -1 })
            .limit(8)
            .populate('author', 'username profilePicture')
            .lean();

        res.status(200).json({
            trending: trendingRaw.map((p) => enrichExplorePost(p, uid)),
            latest: latestRaw.map((p) => enrichExplorePost(p, uid))
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getExploreFeed = async (req, res) => {
    try {
        const { search, userId, sort = 'trending' } = req.query;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 24));
        const skip = (page - 1) * limit;
        const match = buildExploreMatch(search, userId);
        const uid = req.user?.id;

        if (sort === 'latest') {
            const raw = await Post.find(match)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit + 1)
                .populate('author', 'username profilePicture')
                .lean();
            const hasMore = raw.length > limit;
            const posts = raw.slice(0, limit).map((p) => enrichExplorePost(p, uid));
            return res.status(200).json({ posts, page, hasMore });
        }

        const raw = await Post.aggregate([
            { $match: match },
            {
                $addFields: {
                    engagementScore: {
                        $add: [
                            { $multiply: [{ $size: { $ifNull: ['$likes', []] } }, 2] },
                            { $ifNull: ['$views', 0] }
                        ]
                    }
                }
            },
            { $sort: { engagementScore: -1, createdAt: -1 } },
            { $skip: skip },
            { $limit: limit + 1 },
            ...authorLookupStages()
        ]);
        const hasMore = raw.length > limit;
        const posts = raw.slice(0, limit).map((p) => enrichExplorePost(p, uid));
        res.status(200).json({ posts, page, hasMore });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.recordView = async (req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true }
        );
        if (!post) return res.status(404).json({ error: 'Post not found' });
        await User.findByIdAndUpdate(post.author, {
            $inc: { totalViews: 1, earnings: EARNINGS_PER_VIEW }
        });
        res.status(200).json({ views: post.views });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.toggleSavePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        const idx = post.savedBy.findIndex((id) => id.toString() === req.user.id.toString());
        if (idx >= 0) post.savedBy.splice(idx, 1);
        else post.savedBy.push(req.user.id);
        await post.save();
        const populated = await Post.findById(post._id)
            .populate('author', 'username profilePicture')
            .populate('comments.user', 'username profilePicture');
        res.status(200).json(populated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        const alreadyLiked = post.likes.some((id) => id.toString() === req.user.id.toString());

        if (alreadyLiked) {
            post.likes = post.likes.filter(id => id.toString() !== req.user.id.toString());
        } else {
            post.likes.push(req.user.id);
        }
        await post.save();

        // Update creator totals + earnings based on like/unlike
        const delta = alreadyLiked ? -1 : 1;
        await User.findByIdAndUpdate(post.author, {
            $inc: { totalLikes: delta, earnings: delta * EARNINGS_PER_LIKE }
        });

        const populated = await Post.findById(post._id).populate('author', 'username profilePicture').lean();
        const uid = req.user?.id;
        res.status(200).json(enrichExplorePost(populated, uid));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.commentPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        const comment = {
            user: req.user.id,
            text: req.body.text
        };
        post.comments.push(comment);
        await post.save();
        
        const populatedPost = await Post.findById(req.params.id).populate('comments.user', 'username profilePicture');
        res.status(201).json(populatedPost);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getCreatorAnalytics = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.user.id }).sort({ createdAt: -1 });
        let totalViews = 0;
        let totalLikes = 0;

        posts.forEach(post => {
            totalViews += (post.views || 0);
            totalLikes += (post.likes.length || 0);
        });

        // Earnings logic: 1 like = ₹1, 100 views = ₹10
        const earnings = (totalViews * EARNINGS_PER_VIEW) + (totalLikes * EARNINGS_PER_LIKE);

        res.status(200).json({
            totalViews,
            totalLikes,
            totalPosts: posts.length,
            earnings: Number(earnings.toFixed(2)),
            topPosts: posts.slice().sort((a,b) => (b.likes?.length || 0) - (a.likes?.length || 0)).slice(0, 5)
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMyPosts = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.user.id })
            .sort({ createdAt: -1 })
            .limit(50);
        res.status(200).json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username profilePicture')
            .populate('comments.user', 'username profilePicture');
        if (!post) return res.status(404).json({ error: 'Post not found' });
        const uid = req.user?.id;
        return res.status(200).json(enrichExplorePost(post.toObject(), uid));
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
