const Joi = require('joi');

/** Schéma Joi du corps d'inscription (name, email, password). */
exports.authRegisterSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required().messages({
        'any.required': 'Le nom est requis.',
        'string.base': 'Le nom doit être une chaîne de caractères.',
        'string.empty': 'Le nom est requis.',
        'string.min': 'Le nom doit contenir au moins 2 caractères.',
        'string.max': 'Le nom ne peut pas dépasser 100 caractères.',
    }),
    email: Joi.string().trim().lowercase().email().required().messages({
        'any.required': "L'email est requis.",
        'string.base': "L'email doit être une chaîne de caractères.",
        'string.empty': "L'email est requis.",
        'string.email': "L'email doit être une adresse email valide.",
    }),
    password: Joi.string().min(8).required().messages({
        'any.required': 'Le mot de passe est requis.',
        'string.base': 'Le mot de passe doit être une chaîne de caractères.',
        'string.empty': 'Le mot de passe est requis.',
        'string.min': 'Le mot de passe doit contenir au moins 8 caractères.',
    }),
});
