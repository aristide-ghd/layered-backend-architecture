const {
    normalizeError,
} = require('../../../src/middlewares/errorNormalizer.middleware');
const errors = require('../../../src/errors');

describe('middlewares/errorNormalizer', () => {
    it('laisse passer une AppError telle quelle', () => {
        // Arrange
        const original = errors.resourceNotFoundError('Introuvable.');

        // Act
        const result = normalizeError(original);

        // Assert
        expect(result).toBe(original);
    });

    it('traduit une violation d’unicité Prisma (P2002) en 409', () => {
        // Arrange
        const prismaError = { code: 'P2002', meta: { target: ['email'] } };

        // Act
        const error = normalizeError(prismaError);

        // Assert
        expect(error).toBeInstanceOf(errors.AppError);
        expect(error.statusCode).toBe(409);
        expect(error.message).toContain('email');
    });

    it('utilise "champ" si la cible P2002 est absente', () => {
        // Act
        const error = normalizeError({ code: 'P2002' });

        // Assert
        expect(error.statusCode).toBe(409);
        expect(error.message).toContain('champ');
    });

    it('traduit P2025 en 404', () => {
        // Act
        const error = normalizeError({ code: 'P2025' });

        // Assert
        expect(error.statusCode).toBe(404);
        expect(error.errorCode).toBe(errors.ERROR_CODES.RESOURCE_NOT_FOUND);
    });

    it('traduit P2003 en 400', () => {
        // Act
        const error = normalizeError({ code: 'P2003' });

        // Assert
        expect(error.statusCode).toBe(400);
        expect(error.errorCode).toBe(errors.ERROR_CODES.VALIDATION_ERROR);
    });

    it('traduit une erreur JWT invalide en 401', () => {
        // Act
        const error = normalizeError({ name: 'JsonWebTokenError' });

        // Assert
        expect(error.statusCode).toBe(401);
        expect(error.errorCode).toBe(errors.ERROR_CODES.UNAUTHORIZED);
    });

    it('traduit un token expiré en 401', () => {
        // Act
        const error = normalizeError({ name: 'TokenExpiredError' });

        // Assert
        expect(error.statusCode).toBe(401);
    });

    it('laisse passer une erreur inconnue', () => {
        // Arrange
        const original = new Error('boom');

        // Act
        const result = normalizeError(original);

        // Assert
        expect(result).toBe(original);
    });
});
