const express = require('express');
const router = express.Router();

// GET /api/blog - Liste des articles publiés
router.get('/', async (req, res) => {
    try {
        const BlogPost = require('../models/BlogPost');
        const posts = await BlogPost.find({ status: 'published' })
            .populate('author', 'username profile.firstName profile.lastName')
            .sort({ publishedAt: -1 })
            .limit(20);

        res.json({
            success: true,
            data: { posts }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching blog posts'
        });
    }
});

// GET /api/blog/:slug - Obtenir un article spécifique
router.get('/:slug', async (req, res) => {
    try {
        const BlogPost = require('../models/BlogPost');
        const post = await BlogPost.findOne({ 
            slug: req.params.slug, 
            status: 'published' 
        }).populate('author', 'username profile.firstName profile.lastName');

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Blog post not found'
            });
        }

        // Incrémenter les vues
        await post.incrementViews();

        res.json({
            success: true,
            data: { post }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching blog post'
        });
    }
});

module.exports = router;
