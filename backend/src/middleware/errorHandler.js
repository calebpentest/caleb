const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log l'erreur
    logger.error(err);

    // Erreur de validation Mongoose
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(error => error.message).join(', ');
        error = {
            statusCode: 400,
            message: req.__('validation.invalid_data') + ': ' + message,
            code: 'VALIDATION_ERROR'
        };
    }

    // Erreur de duplicata Mongoose
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = req.__('validation.duplicate_field', { field });
        error = {
            statusCode: 400,
            message,
            code: 'DUPLICATE_ERROR'
        };
    }

    // Erreur ObjectId invalide
    if (err.name === 'CastError') {
        const message = req.__('validation.invalid_id');
        error = {
            statusCode: 400,
            message,
            code: 'INVALID_ID'
        };
    }

    // Erreur JWT
    if (err.name === 'JsonWebTokenError') {
        const message = req.__('auth.invalid_token');
        error = {
            statusCode: 401,
            message,
            code: 'INVALID_TOKEN'
        };
    }

    // Erreur JWT expiré
    if (err.name === 'TokenExpiredError') {
        const message = req.__('auth.token_expired');
        error = {
            statusCode: 401,
            message,
            code: 'TOKEN_EXPIRED'
        };
    }

    // Erreur de taille de fichier
    if (err.code === 'LIMIT_FILE_SIZE') {
        const message = req.__('upload.file_too_large');
        error = {
            statusCode: 400,
            message,
            code: 'FILE_TOO_LARGE'
        };
    }

    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || req.__('error.internal_server_error'),
        code: error.code || 'INTERNAL_ERROR',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = errorHandler;
