const { escapeHtml } = require('../../../../utils');

/**
 * Fournit un bouton HTML réutilisable dans les templates d'email.
 */
exports.button = ({ url, label }) =>
    `<a href="${escapeHtml(url)}" style="display: inline-block; padding: 12px 20px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">${escapeHtml(label)}</a>`;
