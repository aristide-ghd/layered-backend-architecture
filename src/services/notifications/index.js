/**
 * Point d'entrée des notifiers.
 */

const authNotifier = require('./auth.notifier');

module.exports = {
    ...authNotifier,
};
