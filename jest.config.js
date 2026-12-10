/**
 * Configuration de Jest pour les tests.
 */
module.exports = {
    testEnvironment: 'node',
    roots: ['<rootDir>/tests'],
    testMatch: ['**/*.test.js', '**/*.spec.js'],
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
    clearMocks: true,
    restoreMocks: true,
    collectCoverageFrom: [
        'src/**/*.js',
        '!src/**/index.js',
        '!src/**/*.routes.js',
        '!src/config/**',
    ],
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'html'],
    coverageThreshold: {
        global: {
            branches: 70,
            functions: 70,
            lines: 70,
            statements: 70,
        },
    },
    testTimeout: 30000,
    verbose: true,
};
