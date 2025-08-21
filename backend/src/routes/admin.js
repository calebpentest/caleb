const express = require('express');
const router = express.Router();

// GET /api/admin/dashboard - Statistiques du dashboard
router.get('/dashboard', async (req, res) => {
    try {
        const User = require('../models/User');
        const Report = require('../models/Report');
        const BlogPost = require('../models/BlogPost');
        const Project = require('../models/Project');

        const stats = {
            users: await User.countDocuments(),
            reports: {
                total: await Report.countDocuments(),
                pending: await Report.countDocuments({ status: 'pending' }),
                approved: await Report.countDocuments({ status: 'approved' })
            },
            blogPosts: await BlogPost.countDocuments({ status: 'published' }),
            projects: await Project.countDocuments({ status: 'published' })
        };

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard stats'
        });
    }
});

module.exports = router;
