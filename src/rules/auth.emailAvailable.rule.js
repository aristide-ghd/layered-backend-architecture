const errors = require('../errors');

/**
 * Règle : l'email doit être disponible à l'inscription.
 *
 * Pure, sans I/O : reçoit l'utilisateur éventuellement existant et lève une
 * erreur métier typée si la règle échoue.
 *
 * @param {object|null} existingUser - Utilisateur déjà associé à l'email, ou null
 */
exports.assertEmailAvailable = (existingUser) => {
    if (existingUser) {
        throw errors.emailAlreadyExistsError();
    }
};
