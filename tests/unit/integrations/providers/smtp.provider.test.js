const mockSendMail = jest.fn();
const mockTransporter = { sendMail: mockSendMail };
const mockCreateTransport = jest.fn(() => mockTransporter);

jest.mock('nodemailer', () => ({ createTransport: mockCreateTransport }));

const smtpProvider = require('../../../../src/integrations/email/providers/smtp.provider');
const { email: emailConfig } = require('../../../../src/config');

describe('integrations/providers/smtp.provider', () => {
    beforeEach(() => {
        mockSendMail.mockReset();
        mockSendMail.mockResolvedValue({ messageId: 'message-1' });
    });

    it('envoie via SMTP avec le from formaté et réutilise le transport', async () => {
        // Arrange
        mockCreateTransport.mockClear();
        const options = {
            from: { name: 'API', email: 'contact@example.com' },
            to: 'destinataire@example.com',
            subject: 'Sujet',
            html: '<p>Contenu</p>',
        };

        // Act
        const result = await smtpProvider.sendMail(options);
        await smtpProvider.sendMail(options);

        // Assert
        expect(mockCreateTransport).toHaveBeenCalledTimes(1);
        expect(mockCreateTransport).toHaveBeenCalledWith({
            host: emailConfig.smtp.host,
            port: emailConfig.smtp.port,
            secure: emailConfig.smtp.secure,
            auth: {
                user: emailConfig.smtp.user,
                pass: emailConfig.smtp.pass,
            },
        });
        expect(mockSendMail).toHaveBeenCalledWith({
            from: '"API" <contact@example.com>',
            to: 'destinataire@example.com',
            subject: 'Sujet',
            html: '<p>Contenu</p>',
        });
        expect(result).toEqual({ messageId: 'message-1' });
    });
});
