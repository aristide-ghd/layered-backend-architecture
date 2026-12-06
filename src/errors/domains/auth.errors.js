const { createError } = require('../errorFactory.error');
const ERROR_CODES = require('../codes');
const { HTTP_STATUS } = require('../../constants');

/**
 * Erreur 409 — email déjà utilisé lors de l'inscription.
 */
exports.emailAlreadyExistsError = (
    message = 'Cette adresse email est déjà utilisée.',
    errorCode = ERROR_CODES.EMAIL_ALREADY_EXISTS,
) => createError(message, HTTP_STATUS.CONFLICT, errorCode);
