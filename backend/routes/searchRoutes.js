const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// @route   GET /api/search
// @desc    Full-text search using MongoDB text index (Optimized for Fast Search)
// @query   q=searchTerm, category, minPrice, maxPrice, page, limit
router.get('/', async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters' });
    }

    const query = {
      isActive: true,
      $text: { $search: q }           // Uses MongoDB text index for fast full-text search
    };

    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(query, { score: { $meta: 'textScore' } })       // Include relevance score
        .sort({ score: { $meta: 'textScore' }, createdAt: -1 })    // Sort by relevance
        .skip(skip)
        .limit(Number(limit))
        .populate('seller', 'name')
        .lean(),
      Product.countDocuments(query)
    ]);

    res.json({
      success: true,
      query: q,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      products
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/search/suggestions
// @desc    Search suggestions (fast prefix search using regex)
router.get('/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 1) return res.json({ success: true, suggestions: [] });

    // Regex on indexed name field - fast prefix search
    const products = await Product.find(
      { name: { $regex: `^${q}`, $options: 'i' }, isActive: true },
      { name: 1 }
    ).limit(8).lean();

    res.json({ success: true, suggestions: products.map(p => p.name) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
