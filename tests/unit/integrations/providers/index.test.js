const providers = require('../../../../src/integrations/email/providers');

describe('integrations/providers', () => {
    it('expose les providers réels et le fake de test', () => {
        // Assert
        expect(providers).toEqual(
            expect.objectContaining({
                smtp: expect.objectContaining({ sendMail: expect.any(Function) }),
                brevo: expect.objectContaining({ sendMail: expect.any(Function) }),
                fake: expect.objectContaining({ sendMail: expect.any(Function) }),
            }),
        );
    });
});
