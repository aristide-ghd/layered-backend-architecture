/**
 * Point d'entrée unique de la gestion des erreurs.
 *
 * Expose la classe AppError, les codes d'erreur et les fabriques par domaine.
 * Les couches métier lèvent ces erreurs ; seule la frontière HTTP les traduit.
 */

const AppError = require('./appError.error');
const ERROR_CODES = require('./codes');
const domainErrors = require('./domains');

module.exports = {
    AppError,
    ERROR_CODES,
    ...domainErrors,
};
