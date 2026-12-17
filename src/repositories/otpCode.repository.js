const { prisma } = require('../../lib/prisma');

/**
 * Crée un code OTP pour un utilisateur.
 */
exports.createOtpCode = (data) =>
    prisma.otpCode.create({
        data,
    });
