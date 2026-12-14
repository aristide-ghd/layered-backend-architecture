/**
 * Point d'entrée de la couche repositories.
 */

const userRepository = require('./user.repository');

module.exports = {
    ...userRepository,
};
