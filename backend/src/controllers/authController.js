const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const logger = require('../utils/logger');

class AuthController {
    // Inscription
    async register(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: req.__('validation.invalid_data'),
                    errors: errors.array()
                });
            }

            const { username, email, password } = req.body;
            const result = await authService.register({ username, email, password });

            res.status(201).json({
                success: true,
                message: req.__('auth.registration_successful'),
                data: result
            });

        } catch (error) {
            logger.error('Registration error:', error);
            res.status(400).json({
                success: false,
                message: error.message || req.__('auth.registration_failed')
            });
        }
    }

    // Connexion
    async login(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: req.__('validation.invalid_data'),
                    errors: errors.array()
                });
            }

            const { email, password } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;

            const result = await authService.login(email, password, ipAddress);

            res.json({
                success: true,
                message: req.__('auth.login_successful'),
                data: result
            });

        } catch (error) {
            logger.error('Login error:', error);
            res.status(401).json({
                success: false,
                message: error.message || req.__('auth.login_failed')
            });
        }
    }

    // Déconnexion
    async logout(req, res) {
        // En JWT, la déconnexion côté serveur est optionnelle
        // Le client doit simplement supprimer le token
        res.json({
            success: true,
            message: req.__('auth.logout_successful')
        });
    }

    // Profil utilisateur actuel
    async getProfile(req, res) {
        try {
            const user = req.user;
            res.json({
                success: true,
                data: { user }
            });
        } catch (error) {
            logger.error('Get profile error:', error);
            res.status(500).json({
                success: false,
                message: req.__('error.internal_server_error')
            });
        }
    }

    // Mettre à jour le profil
    async updateProfile(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: req.__('validation.invalid_data'),
                    errors: errors.array()
                });
            }

            const User = require('../models/User');
            const updatedUser = await User.findByIdAndUpdate(
                req.user._id,
                { $set: req.body },
                { new: true, runValidators: true }
            ).select('-password');

            res.json({
                success: true,
                message: req.__('auth.profile_updated'),
                data: { user: updatedUser }
            });

        } catch (error) {
            logger.error('Update profile error:', error);
            res.status(400).json({
                success: false,
                message: error.message || req.__('auth.profile_update_failed')
            });
        }
    }

    // Demande de réinitialisation de mot de passe
    async forgotPassword(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: req.__('validation.invalid_data'),
                    errors: errors.array()
                });
            }

            const { email } = req.body;
            const resetToken = await authService.generatePasswordResetToken(email);

            // En production, envoyer l'email avec le token
            // Pour le développement, retourner le token dans la réponse
            const responseData = process.env.NODE_ENV === 'development' 
                ? { resetToken } 
                : {};

            res.json({
                success: true,
                message: req.__('auth.password_reset_email_sent'),
                data: responseData
            });

        } catch (error) {
            logger.error('Forgot password error:', error);
            res.status(400).json({
                success: false,
                message: error.message || req.__('auth.password_reset_failed')
            });
        }
    }

    // Réinitialisation de mot de passe
    async resetPassword(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: req.__('validation.invalid_data'),
                    errors: errors.array()
                });
            }

            const { token, password } = req.body;
            const result = await authService.resetPassword(token, password);

            res.json({
                success: true,
                message: result.message
            });

        } catch (error) {
            logger.error('Reset password error:', error);
            res.status(400).json({
                success: false,
                message: error.message || req.__('auth.password_reset_failed')
            });
        }
    }

    // Changer le mot de passe
    async changePassword(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: req.__('validation.invalid_data'),
                    errors: errors.array()
                });
            }

            const { currentPassword, newPassword } = req.body;
            const result = await authService.changePassword(
                req.user._id,
                currentPassword,
                newPassword
            );

            res.json({
                success: true,
                message: result.message
            });

        } catch (error) {
            logger.error('Change password error:', error);
            res.status(400).json({
                success: false,
                message: error.message || req.__('auth.password_change_failed')
            });
        }
    }

    // Vérification d'email
    async verifyEmail(req, res) {
        try {
            const { token } = req.params;
            const result = await authService.verifyEmail(token);

            res.json({
                success: true,
                message: result.message
            });

        } catch (error) {
            logger.error('Email verification error:', error);
            res.status(400).json({
                success: false,
                message: error.message || req.__('auth.email_verification_failed')
            });
        }
    }
}

module.exports = new AuthController();
