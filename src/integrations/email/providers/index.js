/**
 * Registre des providers email disponibles.
 */

const smtp = require('./smtp.provider');
const brevo = require('./brevo.provider');

const providers = { smtp, brevo };

if (process.env.NODE_ENV === 'test') {
    providers.fake = require('../../../../tests/fakes/fake.provider');
}

module.exports = providers;
