/**
 * Point d'entrée de l'intégration email.
 */

const mailer = require('./mailer');
const templates = require('./templates');

module.exports = {
    ...mailer,
    ...templates,
};
