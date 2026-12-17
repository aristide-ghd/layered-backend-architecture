/** Assemble le payload de création d'un code OTP. */
exports.buildOtpCodeCreatePayload = ({ userId, codeHash, purpose, expiresAt }) => ({
    userId,
    codeHash,
    purpose,
    expiresAt,
});
