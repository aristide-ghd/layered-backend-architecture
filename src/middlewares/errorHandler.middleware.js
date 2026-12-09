const config = require('../config');
const { normalizeError } = require('./errorNormalizer.middleware');
const errors = require('../errors');

/**
 * Middleware centralisé de gestion des erreurs.
 *
 * Seule cette frontière HTTP traduit une erreur applicative en réponse HTTP.
 * Le format de réponse reste identique pour toutes les erreurs.
 */
exports.errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (config.nodeEnv === 'development' && !err.isOperational) {
        console.error('Error:', err);
    }

    const error = normalizeError(err);
    const hideDetails =
        config.nodeEnv === 'production' && !(error instanceof errors.AppError);

    const response = {
        success: false,
        statusCode: error.statusCode || 500,
        message: hideDetails
            ? 'Erreur serveur interne.'
            : error.message || 'Erreur serveur interne.',
        data: null,
    };

    if (config.nodeEnv === 'development') {
        response.debug = {
            code: error.errorCode || errors.ERROR_CODES.SERVER_ERROR,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
            stack: error.stack,
        };
    }

    return res.status(response.statusCode).json(response);
};
