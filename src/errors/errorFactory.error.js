const AppError = require('./appError.error');

// Fabrique une erreur applicative à partir d'un message, d'un statut HTTP et d'un code métier.
exports.createError = (message, statusCode, errorCode) => new AppError(
    message,
    statusCode,
    errorCode
);
