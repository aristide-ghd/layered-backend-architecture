const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};

/**
 * Neutralise les caractères HTML dangereux d'une valeur avant insertion.
 */
exports.escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
