const express = require('express');
const Shop = require('../models/Shop');
const ReviewLog = require('../models/ReviewLog');
const auth = require('../middleware/auth');

const router = express.Router();

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// PUBLIC: GET /api/shops/public/:slug - Used when customer scans QR code
router.get('/public/:slug', async (req, res) => {
  try {
    const shop = await Shop.findOne({ slug: req.params.slug.toLowerCase() }).select(
      'name slug category googlePlaceId googleReviewUrl keywords'
    );
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }
    res.json(shop);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PROTECTED: GET /api/shops - Get all shops owned by logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const shops = await Shop.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json(shops);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PROTECTED: POST /api/shops - Create a new shop
router.post('/', auth, async (req, res) => {
  try {
    const { name, category, googlePlaceId, googleReviewUrl, keywords } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Shop name is required' });
    }

    let baseSlug = slugify(name) || 'shop';
    let slug = baseSlug;
    let counter = 1;
    while (await Shop.findOne({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const shop = await Shop.create({
      ownerId: req.user.id,
      name,
      slug,
      category: category || 'Business',
      googlePlaceId: googlePlaceId || '',
      googleReviewUrl: googleReviewUrl || '',
      keywords: Array.isArray(keywords) && keywords.length > 0 ? keywords : undefined,
    });

    res.status(201).json(shop);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PROTECTED: PUT /api/shops/:id - Update shop details & keywords
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, category, googlePlaceId, googleReviewUrl, keywords } = req.body;
    const shop = await Shop.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    if (name !== undefined) shop.name = name;
    if (category !== undefined) shop.category = category;
    if (googlePlaceId !== undefined) shop.googlePlaceId = googlePlaceId;
    if (googleReviewUrl !== undefined) shop.googleReviewUrl = googleReviewUrl;
    if (Array.isArray(keywords)) shop.keywords = keywords;

    await shop.save();
    res.json(shop);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PROTECTED: DELETE /api/shops/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const shop = await Shop.findOneAndDelete({ _id: req.params.id, ownerId: req.user.id });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }
    await ReviewLog.deleteMany({ shopId: shop._id });
    res.json({ message: 'Shop deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PROTECTED: GET /api/shops/:id/analytics
router.get('/:id/analytics', auth, async (req, res) => {
  try {
    const shop = await Shop.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const logs = await ReviewLog.find({ shopId: shop._id }).sort({ createdAt: -1 }).limit(100);
    const totalReviews = await ReviewLog.countDocuments({ shopId: shop._id });

    const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const keywordCounts = {};

    logs.forEach((log) => {
      ratingCounts[log.rating] = (ratingCounts[log.rating] || 0) + 1;
      (log.selectedKeywords || []).forEach((kw) => {
        keywordCounts[kw] = (keywordCounts[kw] || 0) + 1;
      });
    });

    res.json({
      totalReviews,
      ratingCounts,
      keywordCounts,
      recentLogs: logs.slice(0, 10),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
