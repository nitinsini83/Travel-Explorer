const bcrypt = require('bcrypt');
const User = require('../models/User');
const Post = require('../models/Post');
const Place = require('../models/Place');

const DEMO_EMAIL = 'demo@travelexplorer.app';
const DEMO_USERNAME = 'TravelExplorerDemo';
const DEMO_PASSWORD = 'DemoExplorer2026!';

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&q=80',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80',
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900&q=80',
  'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=900&q=80',
];

const SAMPLES = [
  { title: 'Alpine sunrise', location: 'Interlaken, Switzerland', caption: 'Golden hour over the peaks — worth the early alarm.' },
  { title: 'Coastal calm', location: 'Amalfi Coast, Italy', caption: 'Cliffside roads, lemon trees, and endless blue.' },
  { title: 'Forest trail', location: 'Banff, Canada', caption: 'Quiet paths and mirror lakes. Pack layers.' },
  { title: 'Island vibes', location: 'Maui, Hawaii', caption: 'Snorkel in the morning, tacos by sunset.' },
  { title: 'City lights', location: 'Tokyo, Japan', caption: 'Neon alleys and the best late-night ramen.' },
  { title: 'Desert dunes', location: 'Merzouga, Morocco', caption: 'Stars like you have never seen from camp.' },
];

async function ensureDemoUser() {
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (user) return user;
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, salt);
  user = await User.create({
    username: DEMO_USERNAME,
    email: DEMO_EMAIL,
    password: hashedPassword,
    bio: 'Official demo account for Travel Explorer.',
  });
  return user;
}

async function ensurePlaces(authorId) {
  for (let i = 0; i < SAMPLES.length; i++) {
    const { location, caption } = SAMPLES[i];
    const img = SAMPLE_IMAGES[i];
    const name = location.split(',')[0].trim();
    try {
      let place = await Place.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
      if (!place) {
        await Place.create({
          name,
          description: caption,
          location,
          images: [img],
          createdBy: authorId,
        });
      } else if (!place.images.includes(img)) {
        place.images.push(img);
        await place.save();
      }
    } catch {
      /* ignore duplicate name races */
    }
  }
}

/**
 * Seeds demo user + posts when the posts collection is empty (first run / empty DB).
 */
async function seedIfEmpty() {
  try {
    const count = await Post.countDocuments();
    if (count > 0) return;
    if (process.env.NODE_ENV === 'production' && process.env.SEED_DEMO_ON_EMPTY !== 'true') {
      return;
    }

    const user = await ensureDemoUser();
    await ensurePlaces(user._id);

    const docs = SAMPLES.map((s, i) => ({
      author: user._id,
      title: s.title,
      location: s.location,
      imageUrl: SAMPLE_IMAGES[i],
      cloudinaryPublicId: '',
      isVideo: false,
      views: 40 + i * 12,
      caption: s.caption,
      tags: ['travel', 'demo', 'photography'],
      likes: [],
      savedBy: [],
    }));

    await Post.insertMany(docs);
    console.log('[seed] Demo posts created (empty database). Login:', DEMO_EMAIL, '/', DEMO_PASSWORD);
  } catch (e) {
    console.error('[seed] Demo seed failed:', e.message);
  }
}

module.exports = { seedIfEmpty, DEMO_EMAIL, DEMO_PASSWORD };
