const baseConfig = require('./jest.config.base');

/**
 * Projet Jest des tests d'intégration (HTTP et base de données réelle).
 */
module.exports = {
    ...baseConfig,
    displayName: 'integration',
    roots: ['<rootDir>/tests/integration'],
    testMatch: ['**/*.test.js', '**/*.spec.js'],
    setupFilesAfterEnv: ['<rootDir>/tests/setup.integration.js'],
};
