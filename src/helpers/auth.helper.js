const repositories = require('../repositories');
const utils = require('../utils');
const rules = require('../rules');
const builders = require('../builders');
const views = require('../views');
const config = require('../config');

/** Prépare l'inscription : vérifie l'email, hache le mot de passe et assemble le payload. */
exports.prepareRegistration = async ({ name, email, password }) => {
    const existingUser = await repositories.findUserByEmail(email, views.USER_PUBLIC_VIEW);
    rules.assertEmailAvailable(existingUser);

    const passwordHash = await utils.hash(password);

    return builders.buildUserCreatePayload({ name, email, passwordHash });
};

/**
 * Génère, hache et persiste un code de vérification email pour l'utilisateur.
 */
exports.createEmailVerificationCode = async ({ user }) => {
    const code = utils.generateOtpCode(config.otp.codeLength);
    const codeHash = await utils.hashOtpCode(code);
    const expiresAt = new Date(Date.now() + config.otp.ttlMinutes * 60 * 1000);
    const payload = builders.buildOtpCodeCreatePayload({
        userId: user.id,
        codeHash,
        purpose: 'EMAIL_VERIFICATION',
        expiresAt,
    });

    await repositories.createOtpCode(payload);

    return { code, expiresInMinutes: config.otp.ttlMinutes };
};
