const errors = require('../errors');

/**
 * Traduit les erreurs techniques (Prisma, JWT…) en erreurs applicatives.
 *
 * Cette fonction ne répond jamais au client : elle normalise seulement l'erreur
 * pour que le middleware de gestion des erreurs produise une réponse cohérente.
 */
exports.normalizeError = (err) => {
    if (err instanceof errors.AppError) {
        return err;
    }

    // Prisma — violation de contrainte d'unicité
    if (err.code === 'P2002') {
        const field = err.meta?.target?.[0] || 'champ';
        return errors.resourceAlreadyExistsError(
            `La valeur du champ "${field}" existe déjà.`,
        );
    }

    // Prisma — ressource non trouvée
    if (err.code === 'P2025') {
        return errors.resourceNotFoundError('Ressource introuvable.');
    }

    // Prisma — référence invalide
    if (err.code === 'P2003') {
        return errors.validationError('Référence invalide.');
    }

    // JWT
    if (err.name === 'JsonWebTokenError') {
        return errors.unauthorizedError('Jeton invalide.');
    }

    if (err.name === 'TokenExpiredError') {
        return errors.unauthorizedError('Jeton expiré.');
    }

    return err;
};
