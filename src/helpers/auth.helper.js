const repositories = require('../repositories');
const utils = require('../utils');
const rules = require('../rules');
const builders = require('../builders');

/**
 * Prépare l'inscription d'un utilisateur.
 *
 * Vérifie la disponibilité de l'email, hache le mot de passe et assemble le
 * payload de création. Délègue la vérification aux rules, la lecture au
 * repository et l'assemblage au builder.
 *
 * @param {object} input
 * @param {string} input.name
 * @param {string} input.email
 * @param {string} input.password
 * @returns {Promise<object>} Payload de création
 */
exports.prepareRegistration = async ({ name, email, password }) => {
    const existingUser = await repositories.findByEmail(email);
    rules.assertEmailAvailable(existingUser);

    const passwordHash = await utils.hash(password);

    return builders.build({ name, email, passwordHash });
};
