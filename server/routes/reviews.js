const express = require('express');
const Shop = require('../models/Shop');
const ReviewLog = require('../models/ReviewLog');
const { generateReview } = require('../services/reviewGenerator');

const router = express.Router();

// PUBLIC: POST /api/reviews/generate
// Generates a review paragraph from star rating + selected keywords and logs it
router.post('/generate', async (req, res) => {
  try {
    const { slug, rating, selectedKeywords } = req.body;

    if (!slug || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Valid shop slug and rating (1-5) are required' });
    }

    const shop = await Shop.findOne({ slug: slug.toLowerCase() });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const keywords = Array.isArray(selectedKeywords) ? selectedKeywords : [];
    const { text, source } = await generateReview({
      shopName: shop.name,
      category: shop.category,
      rating: Number(rating),
      keywords,
    });

    await ReviewLog.create({
      shopId: shop._id,
      rating: Number(rating),
      selectedKeywords: keywords,
      generatedText: text,
      generationSource: source,
    });

    // Build Google Review redirect URL
    let redirectUrl = shop.googleReviewUrl;
    if (!redirectUrl && shop.googlePlaceId) {
      redirectUrl = `https://search.google.com/local/writereview?placeid=${encodeURIComponent(
        shop.googlePlaceId.trim()
      )}`;
    }

    res.json({
      generatedText: text,
      source,
      redirectUrl: redirectUrl || null,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate review', error: err.message });
  }
});

module.exports = router;
