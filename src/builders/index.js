/**
 * Point d'entrée de la couche builders.
 */

const userBuilder = require('./user.builder');
const otpCodeBuilder = require('./otpCode.builder');

module.exports = {
    ...userBuilder,
    ...otpCodeBuilder,
};
