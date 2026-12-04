const AppError = require('./appError.error');

/**
 * Fabrique une erreur applicative.
 *
 * @param {string} message - Message destiné au client
 * @param {number} statusCode - Code HTTP (400, 401, 404…)
 * @param {string} errorCode - Code métier stable (ex: 'USER_NOT_FOUND')
 * @returns {AppError}
 */
exports.createError = (message, statusCode, errorCode) => new AppError(
    message,
    statusCode,
    errorCode
);
