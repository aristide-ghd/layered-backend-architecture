const errors = require('../errors');

/**
 * Middleware 404 : aucune route ne correspond à la requête.
 */
exports.notFound = (req, res, next) => {
    next(
        errors.resourceNotFoundError(
            'La ressource demandée est introuvable.',
            errors.ERROR_CODES.ROUTE_NOT_FOUND,
        ),
    );
};
