/**
 * Point d'entrée de la couche builders.
 */

const userPayloadBuilder = require('./user.payload.builder');

module.exports = {
    ...userPayloadBuilder,
};
