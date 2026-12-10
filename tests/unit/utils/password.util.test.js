const password = require('../../../src/utils/password.util');

describe('utils/password.util', () => {
    const plainPassword = 'secret123';

    it('hashe un mot de passe sans le stocker en clair', async () => {
        // Act
        const hash = await password.hash(plainPassword);

        // Assert
        expect(typeof hash).toBe('string');
        expect(hash).not.toBe(plainPassword);
    });

    it('vérifie un mot de passe correct', async () => {
        // Arrange
        const hash = await password.hash(plainPassword);

        // Act
        const result = await password.verify(plainPassword, hash);

        // Assert
        expect(result).toBe(true);
    });

    it('rejette un mot de passe incorrect', async () => {
        // Arrange
        const hash = await password.hash(plainPassword);

        // Act
        const result = await password.verify('mauvais', hash);

        // Assert
        expect(result).toBe(false);
    });
});
