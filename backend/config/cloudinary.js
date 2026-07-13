const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const isVideo = file?.mimetype?.startsWith('video/');
    return {
      folder: 'travel_explorer',
      resource_type: isVideo ? 'video' : 'image',
      allowed_formats: isVideo
        ? ['mp4', 'mov', 'webm', 'mkv']
        : ['jpeg', 'png', 'jpg', 'webp'],
      ...(isVideo ? {} : { transformation: [{ width: 1000, height: 1000, crop: 'limit' }] })
    };
  }
});

const upload = multer({ storage: storage });

module.exports = { cloudinary, upload };
