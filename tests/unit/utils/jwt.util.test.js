const jwt = require('jsonwebtoken');

const jwtUtil = require('../../../src/utils/jwt.util');
const config = require('../../../src/config');
const { buildUser } = require('../../fixtures/users.fixture');

describe('utils/jwt.util', () => {
    it('génère un access token avec les bons claims', () => {
        // Arrange
        const user = buildUser({ id: 'user-1', tokenVersion: 2 });

        // Act
        const token = jwtUtil.generateAccessToken(user);
        const decoded = jwt.verify(token, config.jwt.accessSecret);

        // Assert
        expect(decoded).toMatchObject({
            userId: user.id,
            tokenVersion: user.tokenVersion,
            type: 'access',
        });
        expect(decoded.exp).toBeGreaterThan(decoded.iat);
    });

    it('génère une paire access + refresh correctement typée', () => {
        // Arrange
        const user = buildUser();

        // Act
        const { accessToken, refreshToken } = jwtUtil.generateAuthTokens(user);

        // Assert
        expect(jwt.decode(accessToken).type).toBe('access');
        expect(jwt.decode(refreshToken).type).toBe('refresh');
    });

    it('signe l’access et le refresh avec des secrets distincts', () => {
        // Arrange
        const user = buildUser();

        // Act
        const { accessToken, refreshToken } = jwtUtil.generateAuthTokens(user);

        // Assert
        expect(() =>
            jwt.verify(accessToken, config.jwt.refreshSecret),
        ).toThrow();
        expect(() =>
            jwt.verify(refreshToken, config.jwt.accessSecret),
        ).toThrow();
        expect(jwt.verify(refreshToken, config.jwt.refreshSecret).userId).toBe(
            user.id,
        );
    });
});
