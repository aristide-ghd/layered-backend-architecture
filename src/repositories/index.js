/**
 * Point d'entrée de la couche repositories.
 */

const userRepository = require('./user.repository');
const otpCodeRepository = require('./otpCode.repository');

module.exports = {
    ...userRepository,
    ...otpCodeRepository,
};
