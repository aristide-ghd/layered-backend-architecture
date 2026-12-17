jest.mock('../../../../src/integrations', () => ({
    emailVerificationCode: jest.fn(() => '<html>code</html>'),
    sendEmail: jest.fn(),
}));

const integrations = require('../../../../src/integrations');
const notifications = require('../../../../src/services/notifications');

describe('services/notifications/auth.notifier', () => {
    it('choisit le destinataire, le sujet et le template du code de vérification', async () => {
        // Arrange
        integrations.sendEmail.mockResolvedValue(true);
        const payload = {
            user: { name: 'Alice', email: 'alice@example.com' },
            code: '123456',
            expiresInMinutes: 10,
        };

        // Act
        const result = await notifications.notifyEmailVerificationCode(payload);

        // Assert
        expect(integrations.emailVerificationCode).toHaveBeenCalledWith({
            name: 'Alice',
            code: '123456',
            expiresInMinutes: 10,
        });
        expect(integrations.sendEmail).toHaveBeenCalledWith(
            'alice@example.com',
            'Votre code de vérification',
            '<html>code</html>',
        );
        expect(result).toBe(true);
    });
});
