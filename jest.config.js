/**
 * Configuration racine de Jest pour les tests.
 *
 * Les projets `unit` et `integration` sont définis dans leurs fichiers dédiés.
 * La couverture et ses seuils s'appliquent à l'ensemble de la suite.
 */
module.exports = {
    projects: ['<rootDir>/jest.config.unit.js', '<rootDir>/jest.config.integration.js'],
    collectCoverageFrom: ['src/**/*.js', '!src/**/index.js', '!src/**/*.routes.js', '!src/config/**'],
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
};
