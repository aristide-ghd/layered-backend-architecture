const builders = require('../../../src/builders');

describe('builders/otpCode.builder', () => {
    it('assemble le payload de création d’un code OTP', () => {
        // Arrange
        const expiresAt = new Date('2026-12-17T12:10:00.000Z');
        const input = {
            userId: 'user-1',
            codeHash: 'otp-hash',
            purpose: 'EMAIL_VERIFICATION',
            expiresAt,
        };

        // Act
        const payload = builders.buildOtpCodeCreatePayload(input);

        // Assert
        expect(payload).toEqual(input);
    });
});
