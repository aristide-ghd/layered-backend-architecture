/**
 * Point d'entrée de la couche services.
 */

const authService = require('./auth.service');
const notifications = require('./notifications');

module.exports = {
    ...authService,
    ...notifications,
};
