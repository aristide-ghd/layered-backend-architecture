const errors = require('../errors');

/**
 * Middleware de validation Joi.
 *
 * Valide et transforme `req[source]` (body, params ou query) selon le schéma
 * fourni. En cas d'échec, l'erreur est confiée au middleware de gestion des
 * erreurs via `next` : ce middleware ne construit pas la réponse lui-même.
 *
 * @param {import('joi').Schema} schema - Schéma de validation
 * @param {'body'|'params'|'query'} source - Partie de la requête à valider
 * @returns {Function} Middleware Express
 */
module.exports = (schema, source = 'body') => (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
        convert: true,
        abortEarly: true,
        stripUnknown: false,
    });

    if (error) {
        return next(errors.validationError(error.details[0].message));
    }

    if (source === 'query') {
        // Express 5 : req.query est un getter re-parsé à chaque accès.
        // On fige la valeur validée sur la requête.
        Object.defineProperty(req, 'query', {
            value,
            writable: true,
            configurable: true,
        });
    } else {
        req[source] = value;
    }

    return next();
};
