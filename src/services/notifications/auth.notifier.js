const { emailVerificationCode, sendEmail } = require('../../integrations');

/**
 * Envoie à l'utilisateur son code de vérification d'adresse email.
 */
exports.notifyEmailVerificationCode = async ({ user, code, expiresInMinutes }) => {
    const html = emailVerificationCode({
        name: user.name,
        code,
        expiresInMinutes,
    });

    return sendEmail(user.email, 'Votre code de vérification', html);
};
