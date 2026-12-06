/**
 * Assemble le payload de création d'un utilisateur (écriture Prisma).
 *
 * Ne lit rien, ne décide rien, ne lève aucune erreur.
 *
 * @param {object} input
 * @param {string} input.name
 * @param {string} input.email
 * @param {string} input.passwordHash
 * @returns {object} Payload prêt à persister
 */
exports.build = ({ name, email, passwordHash }) => ({
    name,
    email,
    passwordHash,
});
