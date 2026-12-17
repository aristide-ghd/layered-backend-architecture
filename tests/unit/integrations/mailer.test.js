const mailer = require('../../../src/integrations/email/mailer');
const { email: emailConfig } = require('../../../src/config');
const fakeProvider = require('../../fakes/fake.provider');

describe('integrations/email/mailer', () => {
    beforeEach(() => {
        fakeProvider.reset();
    });

    it('envoie via le provider configuré et retourne true', async () => {
        // Act
        const result = await mailer.sendEmail('destinataire@example.com', 'Sujet', '<p>Contenu</p>');

        // Assert
        expect(result).toBe(true);
        expect(fakeProvider.sent).toEqual([
            {
                from: { name: emailConfig.senderName, email: emailConfig.from },
                to: 'destinataire@example.com',
                subject: 'Sujet',
                html: '<p>Contenu</p>',
            },
        ]);
    });

    it('retourne false et journalise si le provider échoue', async () => {
        // Arrange
        const error = new Error('boom');
        const provider = { sendMail: jest.fn().mockRejectedValue(error) };
        const send = mailer.createMailer(provider);
        const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

        // Act
        const result = await send('destinataire@example.com', 'Sujet', '<p>Contenu</p>');

        // Assert
        expect(result).toBe(false);
        expect(provider.sendMail).toHaveBeenCalledWith({
            from: { name: emailConfig.senderName, email: emailConfig.from },
            to: 'destinataire@example.com',
            subject: 'Sujet',
            html: '<p>Contenu</p>',
        });
        expect(spy).toHaveBeenCalledWith("Échec de l'envoi de l'email", error);
    });
});
