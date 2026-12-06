const Joi = require('joi');

/**
 * Schémas de validation des entrées HTTP du domaine auth.
 *
 * Vérifie uniquement la forme des données. Aucune règle métier, aucun accès BDD.
 */

const register = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().min(8).required(),
});

module.exports = { register };
