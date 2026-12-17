/**
 * Options Jest partagées par les projets unitaire et intégration.
 */
module.exports = {
    testEnvironment: 'node',
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 30000,
    verbose: true,
};
