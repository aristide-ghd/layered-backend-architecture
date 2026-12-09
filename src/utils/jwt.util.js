const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Génère un access token signé (type 'access') à partir de l'utilisateur.
 */
exports.generateAccessToken = (user) =>
    jwt.sign(
        { userId: user.id, tokenVersion: user.tokenVersion, type: 'access' },
        config.jwt.accessSecret,
        { expiresIn: config.jwt.accessExpiresIn },
    );

/**
 * Génère la paire access + refresh à partir de l'utilisateur.
 * L'access est délégué à `generateAccessToken` ; le refresh est signé ici (type 'refresh').
 */
exports.generateAuthTokens = (user) => ({
    accessToken: exports.generateAccessToken(user),
    refreshToken: jwt.sign(
        { userId: user.id, tokenVersion: user.tokenVersion, type: 'refresh' },
        config.jwt.refreshSecret,
        { expiresIn: config.jwt.refreshExpiresIn },
    ),
});
