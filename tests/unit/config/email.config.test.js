const config = require('../../../src/config');
const emailConfig = require('../../../src/config/email.config');

describe('config/email.config', () => {
    it('expose la configuration email validée par env.js', () => {
        // Assert
        expect(emailConfig).toBe(config.email);
        expect(emailConfig).toEqual(
            expect.objectContaining({
                provider: expect.stringMatching(/^(smtp|brevo|fake)$/),
                from: expect.any(String),
                senderName: expect.any(String),
                smtp: expect.any(Object),
            }),
        );
    });
});
