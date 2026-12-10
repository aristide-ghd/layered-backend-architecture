const builders = require('../../../src/builders');

describe('builders/user.builder', () => {
    it('assemble le payload de création attendu', () => {
        // Arrange
        const input = {
            name: 'Alice',
            email: 'alice@example.com',
            passwordHash: 'hashed',
            extra: 'ignoré',
        };

        // Act
        const payload = builders.buildUserCreatePayload(input);

        // Assert
        expect(payload).toEqual({
            name: 'Alice',
            email: 'alice@example.com',
            passwordHash: 'hashed',
        });
        expect(payload).not.toHaveProperty('extra');
    });
});
