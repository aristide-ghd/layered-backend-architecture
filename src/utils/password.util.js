const argon2 = require('argon2');

/**
 * Hachage et vérification des mots de passe (argon2).
 *
 * Fonction technique générique, sans logique métier ni connaissance du domaine.
 */

exports.hash = (plainPassword) => argon2.hash(plainPassword);

exports.verify = (plainPassword, passwordHash) => argon2.verify(passwordHash, plainPassword);
