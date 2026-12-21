const mongoose = require('mongoose');

const reviewLogSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    selectedKeywords: {
      type: [String],
      default: [],
    },
    generatedText: {
      type: String,
      required: true,
    },
    generationSource: {
      type: String,
      enum: ['gemini', 'template'],
      default: 'template',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReviewLog', reviewLogSchema);
