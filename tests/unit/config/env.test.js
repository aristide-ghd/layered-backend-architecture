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
    'ALLOWED_ORIGINS',
    'FRONTEND_URL',
    'BACKEND_URL',
];

const baseEnv = () => ({
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
    JWT_ACCESS_SECRET: 'a'.repeat(32),
    JWT_REFRESH_SECRET: 'b'.repeat(32),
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
        expect(config.cors.allowedOrigins).toEqual([
            'http://a.com',
            'http://b.com',
        ]);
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
});
