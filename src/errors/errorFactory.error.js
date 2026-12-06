const AppError = require('./appError.error');

/**
 * Fabrique une erreur applicative.
 *
 * `message` est le message destiné au client, `statusCode` le code HTTP
 * (400, 401, 404…) et `errorCode` le code métier stable (ex: 'USER_NOT_FOUND').
 * Retourne une `AppError`.
 */
exports.createError = (message, statusCode, errorCode) => new AppError(
    message,
    statusCode,
    errorCode
);
