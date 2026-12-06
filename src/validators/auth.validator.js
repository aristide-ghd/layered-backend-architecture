const Joi = require('joi');

/** Schémas de validation des entrées HTTP du domaine auth. */
exports.register = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().min(8).required(),
});
