const errors = require('../errors');

// Valide req[source] selon un schéma Joi et transmet toute erreur via next.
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
