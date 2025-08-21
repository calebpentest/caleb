const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const logger = require('../utils/logger');

class AuthService {
    // Générer un token JWT
    generateToken(payload) {
        return jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        });
    }

    // Vérifier un token JWT
    verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw new Error('Invalid token');
        }
    }

    // Inscription d'un nouvel utilisateur
    async register(userData) {
        const { username, email, password } = userData;

        // Vérifier si l'utilisateur existe déjà
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            throw new Error('User already exists with this email or username');
        }

        // Créer le nouvel utilisateur
        const user = new User({
            username,
            email,
            password,
            emailVerificationToken: crypto.randomBytes(32).toString('hex')
        });

        await user.save();

        // Générer le token
        const token = this.generateToken({
            id: user._id,
            email: user.email,
            role: user.role
        });

        // Retourner l'utilisateur sans le mot de passe
        const userResponse = user.toObject();
        delete userResponse.password;

        return {
            user: userResponse,
            token
        };
    }

    // Connexion utilisateur
    async login(email, password, ipAddress) {
        // Trouver l'utilisateur avec le mot de passe
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Vérifier si le compte est verrouillé
        if (user.isLocked) {
            throw new Error('Account is locked due to too many failed login attempts');
        }

        // Vérifier le mot de passe
        const isValidPassword = await user.comparePassword(password);

        if (!isValidPassword) {
            // Incrémenter les tentatives de connexion
            await user.incLoginAttempts();
            throw new Error('Invalid credentials');
        }

        // Réinitialiser les tentatives de connexion
        if (user.loginAttempts && user.loginAttempts > 0) {
            await user.resetLoginAttempts();
        }

        // Mettre à jour les informations de connexion
        user.lastLogin = new Date();
        user.ipAddress = ipAddress;
        await user.save();

        // Générer le token
        const token = this.generateToken({
            id: user._id,
            email: user.email,
            role: user.role
        });

        // Retourner l'utilisateur sans le mot de passe
        const userResponse = user.toObject();
        delete userResponse.password;

        logger.info(`User logged in: ${user.email} from IP: ${ipAddress}`);

        return {
            user: userResponse,
            token
        };
    }

    // Générer un token de réinitialisation de mot de passe
    async generatePasswordResetToken(email) {
        const user = await User.findOne({ email });

        if (!user) {
            throw new Error('No user found with this email');
        }

        const resetToken = user.createPasswordResetToken();
        await user.save();

        return resetToken;
    }

    // Réinitialiser le mot de passe
    async resetPassword(token, newPassword) {
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) {
            throw new Error('Token is invalid or has expired');
        }

        // Mettre à jour le mot de passe
        user.password = newPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        logger.info(`Password reset successful for user: ${user.email}`);

        return { message: 'Password reset successful' };
    }

    // Vérifier l'email
    async verifyEmail(token) {
        const user = await User.findOne({ emailVerificationToken: token });

        if (!user) {
            throw new Error('Invalid verification token');
        }

        user.emailVerified = true;
        user.emailVerificationToken = undefined;
        await user.save();

        logger.info(`Email verified for user: ${user.email}`);

        return { message: 'Email verified successfully' };
    }

    // Changer le mot de passe
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findById(userId).select('+password');

        if (!user) {
            throw new Error('User not found');
        }

        const isValidPassword = await user.comparePassword(currentPassword);

        if (!isValidPassword) {
            throw new Error('Current password is incorrect');
        }

        user.password = newPassword;
        await user.save();

        logger.info(`Password changed for user: ${user.email}`);

        return { message: 'Password changed successfully' };
    }
}

module.exports = new AuthService();
