/**
 * Barrel des fabriques d'erreurs par domaine.
 */

const commonErrors = require('./common.errors');
const authErrors = require('./auth.errors');

module.exports = {
    ...commonErrors,
    ...authErrors,
};
