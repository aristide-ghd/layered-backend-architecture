/**
 * Point d'entrée des templates d'email.
 */

const emailVerificationCode = require('./auth/emailVerificationCode.template');

module.exports = {
    ...emailVerificationCode,
};
