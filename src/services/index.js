/**
 * Point d'entrée de la couche services.
 */

const authService = require('./auth.service');

module.exports = {
    ...authService,
};
