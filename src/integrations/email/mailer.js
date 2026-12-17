const { email: emailConfig } = require('../../config');
const providers = require('./providers');

/**
 * Crée une façade d'envoi pour le provider fourni.
 */
exports.createMailer = (provider) => async (to, subject, html) => {
    try {
        await provider.sendMail({
            from: { name: emailConfig.senderName, email: emailConfig.from },
            to,
            subject,
            html,
        });

        return true;
    } catch (error) {
        console.error("Échec de l'envoi de l'email", error);
        return false;
    }
};

const provider = providers[emailConfig.provider];

if (!provider) {
    throw new Error(`Provider email inconnu : "${emailConfig.provider}"`);
}

/**
 * Envoie un email avec le provider configuré.
 */
exports.sendEmail = exports.createMailer(provider);
