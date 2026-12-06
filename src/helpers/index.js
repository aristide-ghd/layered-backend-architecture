/**
 * Point d'entrée de la couche helpers.
 */

const authRegisterHelper = require('./auth.register.helper');

module.exports = {
    ...authRegisterHelper,
};
