const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// GET /api/reports - Liste des rapports publics
router.get('/', async (req, res) => {
    try {
        const Report = require('../models/Report');
        const reports = await Report.find({ status: 'approved' })
            .populate('submittedBy', 'username')
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            success: true,
            data: { reports }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reports'
        });
    }
});

// POST /api/reports - Créer un nouveau rapport
router.post('/', auth.optionalAuth, async (req, res) => {
    try {
        const Report = require('../models/Report');
        const reportData = {
            ...req.body,
            submittedBy: req.user ? req.user._id : null,
            isAnonymous: !req.user || req.body.isAnonymous
        };

        const report = new Report(reportData);
        await report.save();

        res.status(201).json({
            success: true,
            message: 'Report submitted successfully',
            data: { report }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message || 'Error creating report'
        });
    }
});

// GET /api/reports/:slug - Obtenir un rapport spécifique
router.get('/:slug', async (req, res) => {
    try {
        const Report = require('../models/Report');
        const report = await Report.findOne({ 
            slug: req.params.slug, 
            status: 'approved' 
        }).populate('submittedBy', 'username');

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        // Incrémenter les vues
        await report.incrementViews();

        res.json({
            success: true,
            data: { report }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching report'
        });
    }
});

module.exports = router;
