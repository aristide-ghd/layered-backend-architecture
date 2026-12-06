/**
 * Point d'entrée de la couche validators.
 */

const authValidator = require('./auth.validator');

module.exports = {
    ...authValidator,
};
