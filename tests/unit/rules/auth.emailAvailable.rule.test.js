const rules = require('../../../src/rules');
const errors = require('../../../src/errors');

describe('rules/auth.emailAvailable.rule', () => {
    it('ne lève rien si aucun utilisateur ne correspond', () => {
        // Act & Assert
        expect(() => rules.assertEmailAvailable(null)).not.toThrow();
    });

    it('lève une AppError 409 si l’email est déjà utilisé', () => {
        // Arrange
        const existingUser = { id: 'existing' };

        // Act
        let thrown;

        try {
            rules.assertEmailAvailable(existingUser);
        } catch (error) {
            thrown = error;
        }

        // Assert
        expect(thrown).toBeInstanceOf(errors.AppError);
        expect(thrown.statusCode).toBe(409);
        expect(thrown.errorCode).toBe(errors.ERROR_CODES.EMAIL_ALREADY_EXISTS);
        expect(thrown.isOperational).toBe(true);
    });
});
