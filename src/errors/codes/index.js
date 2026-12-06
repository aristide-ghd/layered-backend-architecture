/**
 * Réexporte tous les codes d'erreur, regroupés par domaine.
 */

const commonErrorCodes = require('./common.error.codes');
const authErrorCodes = require('./auth.error.codes');

module.exports = {
    ...commonErrorCodes,
    ...authErrorCodes,
};
