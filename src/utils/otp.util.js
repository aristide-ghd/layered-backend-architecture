const crypto = require('crypto');
const argon2 = require('argon2');

/**
 * Génère un code OTP numérique de la longueur demandée (zéros initiaux conservés).
 */
exports.generateOtpCode = (length) => Array.from({ length }, () => crypto.randomInt(0, 10)).join('');

/**
 * Hache un code OTP avec argon2 avant persistance.
 */
exports.hashOtpCode = (code) => argon2.hash(code);
