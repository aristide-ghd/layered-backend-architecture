const brevoProvider = require('../../../../src/integrations/email/providers/brevo.provider');
const { email: emailConfig } = require('../../../../src/config');

describe('integrations/providers/brevo.provider', () => {
    const originalFetch = global.fetch;
    const originalApiKey = emailConfig.apiKey;

    beforeEach(() => {
        emailConfig.apiKey = 'brevo-key';
        global.fetch = jest.fn();
    });

    afterAll(() => {
        global.fetch = originalFetch;
        emailConfig.apiKey = originalApiKey;
    });

    it('envoie via l’API Brevo et retourne la réponse JSON', async () => {
        // Arrange
        const response = { messageId: 'brevo-1' };
        global.fetch.mockResolvedValue({
            ok: true,
            json: jest.fn().mockResolvedValue(response),
        });

        // Act
        const result = await brevoProvider.sendMail({
            from: { name: 'API', email: 'contact@example.com' },
            to: 'destinataire@example.com',
            subject: 'Sujet',
            html: '<p>Contenu</p>',
        });

        // Assert
        expect(global.fetch).toHaveBeenCalledWith('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': 'brevo-key',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sender: { name: 'API', email: 'contact@example.com' },
                to: [{ email: 'destinataire@example.com' }],
                subject: 'Sujet',
                htmlContent: '<p>Contenu</p>',
            }),
        });
        expect(result).toEqual(response);
    });

    it('lève une erreur si Brevo refuse l’envoi', async () => {
        // Arrange
        global.fetch.mockResolvedValue({ ok: false, status: 401 });

        // Act & Assert
        await expect(
            brevoProvider.sendMail({
                from: { name: 'API', email: 'contact@example.com' },
                to: 'destinataire@example.com',
                subject: 'Sujet',
                html: '<p>Contenu</p>',
            }),
        ).rejects.toThrow("Brevo a refusé l'envoi (401)");
    });
});
