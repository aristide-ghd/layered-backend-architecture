const { rateLimit } = require('express-rate-limit');
const errors = require('../errors');

const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_MAX = 20;

/**
 * Crée un limiteur de requêtes avec une réponse JSON normalisée (429).
 */
const createRateLimiter = ({
    windowMs = DEFAULT_WINDOW_MS,
    max = DEFAULT_MAX,
} = {}) =>
    rateLimit({
        windowMs,
        limit: max,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            const error = errors.tooManyRequestsError();

            return res.status(error.statusCode).json({
                success: false,
                statusCode: error.statusCode,
                message: error.message,
                data: null,
            });
        },
    });

const authRateLimiter = createRateLimiter();

module.exports = { createRateLimiter, authRateLimiter };
