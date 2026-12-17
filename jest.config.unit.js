const baseConfig = require('./jest.config.base');

/**
 * Projet Jest des tests unitaires (sans I/O réelles ni base de données).
 */
module.exports = {
    ...baseConfig,
    displayName: 'unit',
    roots: ['<rootDir>/tests/unit'],
    testMatch: ['**/*.test.js', '**/*.spec.js'],
    setupFilesAfterEnv: ['<rootDir>/tests/setup.unit.js'],
};
