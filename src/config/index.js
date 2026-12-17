/**
 * Point d'entrée de la couche config.
 */

const env = require('./env');
const email = require('./email.config');

module.exports = {
    ...env,
    email,
};
