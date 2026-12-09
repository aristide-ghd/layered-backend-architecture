const { createError } = require('../errorFactory.error');
const ERROR_CODES = require('../codes');
const { HTTP_STATUS } = require('../../constants');

/**
 * Erreur 400 — erreur de validation.
 */
exports.validationError = (
    message = 'Erreur de validation.',
    errorCode = ERROR_CODES.VALIDATION_ERROR,
) => createError(message, HTTP_STATUS.BAD_REQUEST, errorCode);

/**
 * Erreur 400 — format de valeur invalide.
 */
exports.invalidFormatError = (
    field,
    message = `Valeur invalide pour le champ "${field}".`,
    errorCode = ERROR_CODES.INVALID_FORMAT,
) => createError(message, HTTP_STATUS.BAD_REQUEST, errorCode);

/**
 * Erreur 401 — non autorisé.
 */
exports.unauthorizedError = (
    message = "Vous n'êtes pas autorisé à accéder à cette ressource.",
    errorCode = ERROR_CODES.UNAUTHORIZED,
) => createError(message, HTTP_STATUS.UNAUTHORIZED, errorCode);

/**
 * Erreur 403 — accès interdit.
 */
exports.forbiddenError = (
    message = "L'accès à cette ressource est interdit.",
    errorCode = ERROR_CODES.FORBIDDEN,
) => createError(message, HTTP_STATUS.FORBIDDEN, errorCode);

/**
 * Erreur 404 — ressource introuvable.
 */
exports.resourceNotFoundError = (
    message = 'Ressource introuvable.',
    errorCode = ERROR_CODES.RESOURCE_NOT_FOUND,
) => createError(message, HTTP_STATUS.NOT_FOUND, errorCode);

/**
 * Erreur 409 — ressource déjà existante.
 */
exports.resourceAlreadyExistsError = (
    message = 'La ressource existe déjà.',
    errorCode = ERROR_CODES.RESOURCE_ALREADY_EXISTS,
) => createError(message, HTTP_STATUS.CONFLICT, errorCode);

/**
 * Erreur 429 — trop de requêtes.
 */
exports.tooManyRequestsError = (
    message = 'Trop de requêtes. Réessayez plus tard.',
    errorCode = ERROR_CODES.TOO_MANY_REQUESTS,
) => createError(message, HTTP_STATUS.TOO_MANY_REQUESTS, errorCode);

/**
 * Erreur 500 — erreur serveur interne.
 */
exports.serverError = (
    message = 'Erreur serveur interne.',
    errorCode = ERROR_CODES.SERVER_ERROR,
) => createError(message, HTTP_STATUS.SERVER_ERROR, errorCode);
