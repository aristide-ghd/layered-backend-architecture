/**
 * Point d'entrée de la couche builders.
 */

const userBuilder = require('./user.builder');

module.exports = {
    ...userBuilder,
};
