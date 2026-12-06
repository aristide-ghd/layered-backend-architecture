/**
 * Point d'entrée de la couche builders.
 */

const userCreatePayloadBuilder = require('./user.createPayload.builder');

module.exports = {
    ...userCreatePayloadBuilder,
};
