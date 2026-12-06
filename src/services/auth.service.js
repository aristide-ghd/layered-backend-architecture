const repositories = require('../repositories');
const helpers = require('../helpers');

/**
 * Orchestration du cas d'usage d'inscription.
 *
 * Enchaîne les opérations sans décision conditionnelle : la logique métier vit
 * dans les helpers et les rules.
 *
 * @param {object} data
 * @param {string} data.name
 * @param {string} data.email
 * @param {string} data.password
 * @returns {Promise<object>} Utilisateur créé (projection publique)
 */
exports.register = async (data) => {
    const payload = await helpers.prepareRegistration(data);

    return repositories.create(payload);
};
