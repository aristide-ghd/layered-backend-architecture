const { authRegisterSchema } = require('../../../src/validators');

describe('validators/auth.validator', () => {
    const validBody = {
        name: '  Alice  ',
        email: '  ALICE@Example.COM ',
        password: 'secret123',
    };

    it('accepte un corps valide et normalise name/email', () => {
        // Act
        const { error, value } = authRegisterSchema.validate(validBody);

        // Assert
        expect(error).toBeUndefined();
        expect(value.name).toBe('Alice');
        expect(value.email).toBe('alice@example.com');
    });

    it.each(['name', 'email', 'password'])(
        'refuse un corps sans %s',
        (field) => {
            // Arrange
            const body = { ...validBody };
            delete body[field];

            // Act
            const { error } = authRegisterSchema.validate(body);

            // Assert
            expect(error).toBeDefined();
        },
    );

    it.each([
        ['un nom trop court', { name: 'A' }],
        ['un nom trop long', { name: 'a'.repeat(101) }],
        ['un email invalide', { email: 'pas-un-email' }],
        ['un mot de passe trop court', { password: 'short' }],
    ])('refuse %s', (_label, overrides) => {
        // Act
        const { error } = authRegisterSchema.validate({
            ...validBody,
            ...overrides,
        });

        // Assert
        expect(error).toBeDefined();
    });

    it('refuse un corps non-objet', () => {
        // Act
        const { error } = authRegisterSchema.validate(null);

        // Assert
        expect(error).toBeDefined();
    });
});
