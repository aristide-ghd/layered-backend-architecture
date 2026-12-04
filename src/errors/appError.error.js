/**
 * Classe de base de toutes les erreurs applicatives.
 *
 * Une erreur applicative est « opérationnelle » : elle est prévue par le code
 * (règle métier violée, ressource absente…) et sera traduite en réponse HTTP
 * par le middleware de gestion des erreurs.
 */
class AppError extends Error {
    constructor(message, statusCode, errorCode) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
