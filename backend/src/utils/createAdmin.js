const bcrypt = require('bcryptjs');
const User = require('../models/User');
const logger = require('./logger');

const createAdminUser = async () => {
    try {
        // Vérifier si un admin existe déjà
        const existingAdmin = await User.findOne({ role: 'admin' });

        if (existingAdmin) {
            logger.info('Admin user already exists');
            return;
        }

        // Créer l'utilisateur admin par défaut
        const adminData = {
            username: 'admin',
            email: process.env.ADMIN_EMAIL || 'admin@cyber-threat-platform.com',
            password: process.env.ADMIN_PASSWORD || 'admin123456',
            role: 'admin',
            isActive: true,
            emailVerified: true,
            profile: {
                firstName: 'System',
                lastName: 'Administrator',
                bio: 'Default system administrator account'
            }
        };

        const admin = new User(adminData);
        await admin.save();

        logger.info('✅ Default admin user created successfully');
        logger.info(`📧 Email: ${adminData.email}`);
        logger.info(`🔑 Password: ${adminData.password}`);
        logger.warn('⚠️  Please change the default admin password after first login!');

    } catch (error) {
        logger.error('❌ Error creating admin user:', error);
    }
};

module.exports = createAdminUser;
