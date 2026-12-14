/**
 * Réexporte tous les codes d'erreur, regroupés par domaine.
 */

const commonErrorCodes = require('./common.error.codes');
const { AUTH_ERROR_CODES } = require('./auth.error.codes');

module.exports = {
    ...commonErrorCodes,
    ...AUTH_ERROR_CODES,
};
