/**
 * Point d'entrée de la couche validators.
 */

const authRegisterValidator = require('./auth.register.validator');

module.exports = {
    ...authRegisterValidator,
};
