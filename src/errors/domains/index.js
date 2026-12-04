/**
 * Barrel des fabriques d'erreurs par domaine.
 */

const commonErrors = require('./common.errors');

module.exports = {
    ...commonErrors,
};
