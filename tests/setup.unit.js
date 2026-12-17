/**
 * Environnement factice des tests unitaires.
 *
 * Aucun fichier `.env` réel n'est chargé : les tests unitaires doivent pouvoir
 * s'exécuter sans base de données ni accès réseau.
 */
const unitEnv = {
    NODE_ENV: 'test',
    PORT: '3000',
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/unit_tests',
    JWT_ACCESS_SECRET: 'u'.repeat(32),
    JWT_REFRESH_SECRET: 'r'.repeat(32),
    OTP_CODE_LENGTH: '6',
    OTP_MAX_ATTEMPTS: '5',
    OTP_TTL_MINUTES: '10',
    EMAIL_PROVIDER: 'fake',
    EMAIL_FROM: 'test@example.com',
    EMAIL_SENDER_NAME: 'API Bibliothèque',
    ALLOWED_ORIGINS: 'http://localhost:3000',
};

Object.assign(process.env, unitEnv);

jest.setTimeout(30000);
