const userRepository = require('../repositories/user.repository');
const passwordUtil = require('../utils/password.util');
const { assertEmailAvailable } = require('../rules/auth.emailAvailable.rule');
const userPayloadBuilder = require('../builders/user.payload.builder');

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
    const existingUser = await userRepository.findByEmail(email);
    assertEmailAvailable(existingUser);

    const passwordHash = await passwordUtil.hash(password);

    return userPayloadBuilder.build({ name, email, passwordHash });
};
