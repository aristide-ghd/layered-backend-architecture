/**
 * Réexporte tous les codes d'erreur, regroupés par domaine.
 */

const commonErrorCodes = require('./common.error.codes');

module.exports = {
    ...commonErrorCodes,
};
