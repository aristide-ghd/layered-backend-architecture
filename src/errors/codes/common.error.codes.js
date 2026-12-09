/**
 * Codes d'erreur transverses à l'application.
 *
 * Ces codes sont stables : ils identifient la nature de l'erreur indépendamment
 * du message affiché au client.
 */
const COMMON_ERROR_CODES = {
    SERVER_ERROR: 'SERVER_ERROR',
    ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    INVALID_FORMAT: 'INVALID_FORMAT',
    RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
    RESOURCE_ALREADY_EXISTS: 'RESOURCE_ALREADY_EXISTS',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
};

module.exports = COMMON_ERROR_CODES;
