const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

class AuthMiddleware {
    // Authentifier l'utilisateur via JWT
    async authenticate(req, res, next) {
        try {
            const token = req.header('Authorization')?.replace('Bearer ', '');

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: req.__('auth.token_required'),
                    code: 'TOKEN_REQUIRED'
                });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: req.__('auth.user_not_found'),
                    code: 'USER_NOT_FOUND'
                });
            }

            if (!user.isActive) {
                return res.status(403).json({
                    success: false,
                    message: req.__('auth.account_inactive'),
                    code: 'ACCOUNT_INACTIVE'
                });
            }

            req.user = user;
            next();
        } catch (error) {
            logger.error('Authentication error:', error);
            return res.status(401).json({
                success: false,
                message: req.__('auth.invalid_token'),
                code: 'INVALID_TOKEN'
            });
        }
    }

    // Autoriser selon les rôles
    authorize(roles = []) {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: req.__('auth.unauthorized'),
                    code: 'UNAUTHORIZED'
                });
            }

            if (roles.length && !roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: req.__('auth.insufficient_permissions'),
                    code: 'INSUFFICIENT_PERMISSIONS'
                });
            }

            next();
        };
    }

    // Middleware optionnel (pour les routes publiques avec utilisateur optionnel)
    async optionalAuth(req, res, next) {
        try {
            const token = req.header('Authorization')?.replace('Bearer ', '');

            if (token) {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const user = await User.findById(decoded.id).select('-password');

                if (user && user.isActive) {
                    req.user = user;
                }
            }

            next();
        } catch (error) {
            // En cas d'erreur, continuer sans utilisateur
            next();
        }
    }
}

module.exports = new AuthMiddleware();
