const { escapeHtml } = require('../../../utils');

/**
 * Fournit le squelette HTML commun des emails.
 */
exports.layout = ({ title, children, titleColor = '#111827' }) => `<!DOCTYPE html>
<html lang="fr">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(title)}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: Arial, sans-serif; color: #111827;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 24px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 8px; padding: 32px;">
                        <tr>
                            <td>
                                <h1 style="margin: 0 0 24px; font-size: 22px; color: ${escapeHtml(titleColor)};">${escapeHtml(title)}</h1>
                                ${children}
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
</html>`;
