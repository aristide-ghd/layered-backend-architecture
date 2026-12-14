/**
 * Point d'entrée de la couche controllers.
 */

const authController = require('./auth.controller');

module.exports = {
    ...authController,
};
