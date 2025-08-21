const express = require('express');
const router = express.Router();

// GET /api/projects - Liste des projets publics
router.get('/', async (req, res) => {
    try {
        const Project = require('../models/Project');
        const projects = await Project.find({ 
            status: 'published',
            visibility: 'public'
        })
        .populate('author', 'username profile.firstName profile.lastName')
        .sort({ publishedAt: -1 })
        .limit(20);

        res.json({
            success: true,
            data: { projects }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching projects'
        });
    }
});

// GET /api/projects/:slug - Obtenir un projet spécifique
router.get('/:slug', async (req, res) => {
    try {
        const Project = require('../models/Project');
        const project = await Project.findOne({ 
            slug: req.params.slug, 
            status: 'published',
            visibility: 'public'
        }).populate('author', 'username profile.firstName profile.lastName');

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        // Incrémenter les vues
        await project.incrementViews();

        res.json({
            success: true,
            data: { project }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching project'
        });
    }
});

module.exports = router;
