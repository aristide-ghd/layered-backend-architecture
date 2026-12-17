const { email: emailConfig } = require('../../../config');

/**
 * Envoie un email via l'API HTTP Brevo.
 */
exports.sendMail = async ({ from, to, subject, html }) => {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': emailConfig.apiKey,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            sender: { name: from.name, email: from.email },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
    });

    if (!response.ok) {
        throw new Error(`Brevo a refusé l'envoi (${response.status})`);
    }

    return response.json();
};
