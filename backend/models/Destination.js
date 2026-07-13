const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: true // e.g., 'Historical Sites', 'Beaches', 'Urban'
  },
  budget: {
    type: Number,
    required: true // Estimated daily budget
  },
  description: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Destination', destinationSchema);
