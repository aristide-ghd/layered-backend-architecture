const { escapeHtml } = require('../../../../utils');
const { layout } = require('../layout');

/**
 * Produit le HTML de l'email contenant le code de vérification d'adresse email.
 */
exports.emailVerificationCode = function emailVerificationCode({ name, code, expiresInMinutes }) {
    return layout({
        title: 'Vérification de votre adresse email',
        children: `
            <p>Bonjour <strong>${escapeHtml(name)}</strong>,</p>
            <p>Voici votre code de vérification :</p>
            <p style="margin: 24px 0; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #111827;">${escapeHtml(code)}</p>
            <p>Ce code est valable ${escapeHtml(expiresInMinutes)} minutes.</p>
            <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
        `,
    });
};
