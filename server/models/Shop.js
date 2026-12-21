const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'Business',
      trim: true,
    },
    googlePlaceId: {
      type: String,
      trim: true,
      default: '',
    },
    googleReviewUrl: {
      type: String,
      trim: true,
      default: '',
    },
    keywords: {
      type: [String],
      default: ['Friendly Staff', 'Great Service', 'Clean Environment', 'Good Value'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shop', shopSchema);
