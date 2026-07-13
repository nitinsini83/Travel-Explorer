const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  description: {
    type: String,
    default: 'A beautiful tourist place.'
  },
  location: {
    type: String,
    required: true
  },
  images: [{
    type: String
  }],
  category: {
    type: String,
    default: 'Tourist Place'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('Place', placeSchema);
