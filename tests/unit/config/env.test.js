jest.mock('dotenv', () => ({ config: jest.fn() }));

const ENV_KEYS = [
    'NODE_ENV',
    'PORT',
    'DATABASE_URL',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
    'JWT_ACCESS_EXPIRES_IN',
    'JWT_REFRESH_EXPIRES_IN',
    'OTP_CODE_LENGTH',
    'OTP_MAX_ATTEMPTS',
    'OTP_TTL_MINUTES',
    'EMAIL_PROVIDER',
    'EMAIL_FROM',
    'EMAIL_SENDER_NAME',
    'EMAIL_HOST',
    'EMAIL_PORT',
    'EMAIL_SECURE',
    'EMAIL_USER',
    'EMAIL_PASS',
    'EMAIL_API_KEY',
    'ALLOWED_ORIGINS',
    'FRONTEND_URL',
    'BACKEND_URL',
];

const baseEnv = () => ({
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
    JWT_ACCESS_SECRET: 'a'.repeat(32),
    JWT_REFRESH_SECRET: 'b'.repeat(32),
    EMAIL_FROM: 'contact@example.com',
    EMAIL_HOST: 'smtp.example.com',
    EMAIL_USER: 'contact@example.com',
    EMAIL_PASS: 'secret',
});

const loadConfig = () => {
    jest.resetModules();
    return require('../../../src/config/env');
};

describe('config/env', () => {
    const original = {};

    beforeAll(() => {
        for (const key of ENV_KEYS) original[key] = process.env[key];
    });

    beforeEach(() => {
        for (const key of ENV_KEYS) delete process.env[key];
        Object.assign(process.env, baseEnv());
    });

    afterAll(() => {
        for (const key of ENV_KEYS) {
            if (original[key] === undefined) delete process.env[key];
            else process.env[key] = original[key];
        }
    });

    it('construit la configuration depuis un environnement valide', () => {
        // Arrange
        process.env.PORT = '4000';
        process.env.ALLOWED_ORIGINS = 'http://a.com, http://b.com , ,';

        // Act
        const config = loadConfig();

        // Assert
        expect(config.port).toBe(4000);
        expect(config.nodeEnv).toBe('development');
        expect(config.databaseUrl).toBe(baseEnv().DATABASE_URL);
        expect(config.jwt.accessSecret).toBe(baseEnv().JWT_ACCESS_SECRET);
        expect(config.cors.allowedOrigins).toEqual(['http://a.com', 'http://b.com']);
    });

    it('applique les valeurs par défaut', () => {
        // Act
        const config = loadConfig();

        // Assert
        expect(config.port).toBe(3000);
        expect(config.jwt.accessExpiresIn).toBe('15m');
        expect(config.jwt.refreshExpiresIn).toBe('7d');
        expect(config.otp).toEqual({
            codeLength: 6,
            maxAttempts: 5,
            ttlMinutes: 10,
        });
        expect(config.email).toEqual({
            provider: 'smtp',
            from: 'contact@example.com',
            senderName: 'API Bibliothèque',
            smtp: {
                host: 'smtp.example.com',
                port: 587,
                secure: false,
                user: 'contact@example.com',
                pass: 'secret',
            },
            apiKey: undefined,
        });
    });

    it('échoue si DATABASE_URL est absent', () => {
        // Arrange
        delete process.env.DATABASE_URL;

        // Act & Assert
        expect(() => loadConfig()).toThrow(/DATABASE_URL/);
    });

    it('échoue si un secret JWT est trop court', () => {
        // Arrange
        process.env.JWT_ACCESS_SECRET = 'trop-court';

        // Act & Assert
        expect(() => loadConfig()).toThrow(/JWT_ACCESS_SECRET/);
    });

    it('échoue si un secret JWT de refresh est absent', () => {
        // Arrange
        delete process.env.JWT_REFRESH_SECRET;

        // Act & Assert
        expect(() => loadConfig()).toThrow(/JWT_REFRESH_SECRET/);
    });

    it('échoue si NODE_ENV est invalide', () => {
        // Arrange
        process.env.NODE_ENV = 'staging';

        // Act & Assert
        expect(() => loadConfig()).toThrow(/NODE_ENV/);
    });

    it('échoue si une valeur OTP est vide (mode strict)', () => {
        // Arrange
        process.env.OTP_CODE_LENGTH = '';

        // Act & Assert
        expect(() => loadConfig()).toThrow(/OTP_CODE_LENGTH/);
    });

    it('valide la configuration Brevo sans exiger les variables SMTP', () => {
        // Arrange
        process.env.EMAIL_PROVIDER = 'brevo';
        process.env.EMAIL_API_KEY = 'brevo-key';
        delete process.env.EMAIL_HOST;
        delete process.env.EMAIL_USER;
        delete process.env.EMAIL_PASS;

        // Act
        const config = loadConfig();

        // Assert
        expect(config.email.provider).toBe('brevo');
        expect(config.email.apiKey).toBe('brevo-key');
        expect(config.email.smtp.host).toBeUndefined();
    });

    it('échoue si le provider Brevo est sans clé API', () => {
        // Arrange
        process.env.EMAIL_PROVIDER = 'brevo';
        delete process.env.EMAIL_API_KEY;

        // Act & Assert
        expect(() => loadConfig()).toThrow(/EMAIL_API_KEY/);
    });

    it('échoue si le provider SMTP est sans hôte', () => {
        // Arrange
        delete process.env.EMAIL_HOST;

        // Act & Assert
        expect(() => loadConfig()).toThrow(/EMAIL_HOST/);
    });

    it('échoue si EMAIL_FROM est absent', () => {
        // Arrange
        delete process.env.EMAIL_FROM;

        // Act & Assert
        expect(() => loadConfig()).toThrow(/EMAIL_FROM/);
    });

    it('accepte le provider fake uniquement en test', () => {
        // Arrange
        process.env.NODE_ENV = 'test';
        process.env.EMAIL_PROVIDER = 'fake';
        delete process.env.EMAIL_HOST;
        delete process.env.EMAIL_USER;
        delete process.env.EMAIL_PASS;

        // Act
        const config = loadConfig();

        // Assert
        expect(config.email.provider).toBe('fake');
    });

    it('refuse le provider fake hors test', () => {
        // Arrange
        process.env.EMAIL_PROVIDER = 'fake';

        // Act & Assert
        expect(() => loadConfig()).toThrow(/EMAIL_PROVIDER/);
    });

    it('convertit EMAIL_SECURE en booléen', () => {
        // Arrange
        process.env.EMAIL_SECURE = 'true';

        // Act
        const config = loadConfig();

        // Assert
        expect(config.email.smtp.secure).toBe(true);
    });
});
