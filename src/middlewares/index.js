/**
 * Réexporte tous les middlewares de l'application.
 */

const errorHandlerMiddleware = require('./errorHandler.middleware');
const errorNormalizerMiddleware = require('./errorNormalizer.middleware');
const notFoundMiddleware = require('./notFound.middleware');
const joiMiddleware = require('./joi.middleware');

module.exports = {
    ...errorHandlerMiddleware,
    ...errorNormalizerMiddleware,
    ...notFoundMiddleware,
    validate: joiMiddleware,
};
