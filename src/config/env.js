const Joi = require('joi');
require('dotenv').config();

/**
 * Configuration et validation des variables d'environnement.
 *
 * Ce module charge les variables depuis `.env` et valide leur présence et leur
 * format avec Joi. L'application ne démarre pas si la configuration est invalide.
 *
 * Usage :
 *   const config = require('../config');
 *   jwt.sign(payload, config.jwt.accessSecret);
 */
const envSchema = Joi.object({
    NODE_ENV: Joi.string()
        .valid('development', 'production', 'test')
        .default('development'),

    PORT: Joi.number().default(3000),

    DATABASE_URL: Joi.string()
        .required()
        .description('URL de connexion PostgreSQL'),

    JWT_ACCESS_SECRET: Joi.string()
        .min(32)
        .required()
        .description('Secret JWT (32 caractères minimum)'),

    JWT_REFRESH_SECRET: Joi.string()
        .min(32)
        .required()
        .description('Secret JWT de refresh (32 caractères minimum)'),

    JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),

    JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

    OTP_CODE_LENGTH: Joi.number().integer().min(4).max(10).default(6),

    OTP_MAX_ATTEMPTS: Joi.number().integer().min(1).default(5),

    OTP_TTL_MINUTES: Joi.number().integer().min(1).default(10),

    ALLOWED_ORIGINS: Joi.string()
        .allow('')
        .description('Origines CORS autorisées, séparées par des virgules'),

    FRONTEND_URL: Joi.string().allow(''),

    BACKEND_URL: Joi.string().uri().allow(''),
}).unknown();

const { error, value: envVars } = envSchema.validate(process.env, {
    abortEarly: false,
    convert: true,
});

if (error) {
    const details = error.details
        .map((detail) => `  - ${detail.message}`)
        .join('\n');
    throw new Error(`Erreur de validation de la configuration:\n${details}`);
}

const splitOrigins = (value) =>
    value
        ? value
              .split(',')
              .map((origin) => origin.trim())
              .filter(Boolean)
        : [];

module.exports = {
    port: envVars.PORT,
    nodeEnv: envVars.NODE_ENV,
    databaseUrl: envVars.DATABASE_URL,

    cors: {
        allowedOrigins: splitOrigins(envVars.ALLOWED_ORIGINS),
        frontendUrl: envVars.FRONTEND_URL,
        backendUrl: envVars.BACKEND_URL,
    },

    jwt: {
        accessSecret: envVars.JWT_ACCESS_SECRET,
        refreshSecret: envVars.JWT_REFRESH_SECRET,
        accessExpiresIn: envVars.JWT_ACCESS_EXPIRES_IN,
        refreshExpiresIn: envVars.JWT_REFRESH_EXPIRES_IN,
    },

    otp: {
        codeLength: envVars.OTP_CODE_LENGTH,
        maxAttempts: envVars.OTP_MAX_ATTEMPTS,
        ttlMinutes: envVars.OTP_TTL_MINUTES,
    },
};
