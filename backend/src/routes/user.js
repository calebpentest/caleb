const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(auth.authenticate);

// GET /api/users/me - Profil utilisateur actuel
router.get('/me', (req, res) => {
    res.json({
        success: true,
        data: { user: req.user }
    });
});

// GET /api/users/me/reports - Rapports de l'utilisateur
router.get('/me/reports', async (req, res) => {
    try {
        const Report = require('../models/Report');
        const reports = await Report.find({ submittedBy: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: { reports }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user reports'
        });
    }
});

module.exports = router;
