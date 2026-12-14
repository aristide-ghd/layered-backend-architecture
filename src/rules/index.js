/**
 * Point d'entrée de la couche rules.
 */

const authEmailAvailableRule = require('./auth.emailAvailable.rule');

module.exports = {
    ...authEmailAvailableRule,
};
