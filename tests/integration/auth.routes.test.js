const request = require('supertest');
const argon2 = require('argon2');

const app = require('../../src/app');
const repositories = require('../../src/repositories');
const { prisma } = require('../../lib/prisma');
const { uniqueEmail, buildRegisterPayload } = require('../fixtures/users.fixture');
const { deleteUsers } = require('../helpers/db.helper');
const fakeProvider = require('../fakes/fake.provider');

const register = (overrides = {}) => request(app).post('/api/v1/auth/register').send(buildRegisterPayload(overrides));

describe('API intégration (Neon dev)', () => {
    const createdIds = [];

    const cleanup = async () => {
        await deleteUsers(createdIds);
    };

    beforeEach(() => {
        fakeProvider.reset();
    });

    afterEach(cleanup);

    afterAll(async () => {
        await cleanup();
        await prisma.$disconnect();
    });

    it('GET / répond "API is running"', async () => {
        // Act
        const res = await request(app).get('/');

        // Assert
        expect(res.status).toBe(200);
        expect(res.text).toBe('API is running');
    });

    it('crée un utilisateur et renvoie la projection publique', async () => {
        // Arrange
        const email = uniqueEmail();

        // Act
        const res = await register({ email });

        // Assert
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            success: true,
            statusCode: 201,
            data: { email, name: 'Alice' },
        });
        expect(res.body.data.id).toBeDefined();
        expect(res.body.data).not.toHaveProperty('passwordHash');
        createdIds.push(res.body.data.id);
    });

    it('génère et envoie un code de vérification email à l’inscription', async () => {
        // Arrange
        const email = uniqueEmail();

        // Act
        const res = await register({ email });
        createdIds.push(res.body.data.id);

        // Assert
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            success: true,
            statusCode: 201,
            data: { email },
        });
        expect(res.body.data).not.toHaveProperty('verificationCode');

        const otp = await prisma.otpCode.findFirst({ where: { userId: res.body.data.id } });
        expect(otp).not.toBeNull();
        expect(otp).toMatchObject({
            purpose: 'EMAIL_VERIFICATION',
            attempts: 0,
            consumedAt: null,
        });
        expect(otp.expiresAt.getTime()).toBeGreaterThan(Date.now());

        expect(fakeProvider.sent).toHaveLength(1);
        const emailSent = fakeProvider.sent[0];
        expect(emailSent.to).toBe(email);
        expect(emailSent.subject).toBe('Votre code de vérification');

        const match = emailSent.html.match(/>(\d{6})<\/p>/);
        expect(match).not.toBeNull();
        const code = match[1];
        expect(otp.codeHash).not.toBe(code);
        await expect(argon2.verify(otp.codeHash, code)).resolves.toBe(true);
    });

    it('conserve la réponse 201 si l’envoi de l’email échoue', async () => {
        // Arrange
        jest.spyOn(console, 'error').mockImplementation(() => {});
        jest.spyOn(fakeProvider, 'sendMail').mockRejectedValue(new Error('smtp down'));

        // Act
        const res = await register({ email: uniqueEmail() });
        createdIds.push(res.body.data.id);

        // Assert
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            success: true,
            statusCode: 201,
        });
        expect(res.body).not.toHaveProperty('emailSent');
    });

    it('refuse un email déjà utilisé (409)', async () => {
        // Arrange
        const email = uniqueEmail();
        const first = await register({ email });
        createdIds.push(first.body.data.id);

        // Act
        const res = await register({ email, name: 'Bob' });

        // Assert
        expect(res.status).toBe(409);
        expect(res.body).toMatchObject({ success: false, statusCode: 409 });
    });

    it('refuse un payload invalide (400)', async () => {
        // Act
        const res = await register({
            name: 'A',
            email: 'pas-un-email',
            password: '123',
        });

        // Assert
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.statusCode).toBe(400);
    });

    it('renvoie 404 sur une route inconnue', async () => {
        // Act
        const res = await request(app).get('/api/v1/route-inconnue');

        // Assert
        expect(res.status).toBe(404);
        expect(res.body).toMatchObject({ success: false, statusCode: 404 });
    });

    it('renvoie 500 si une dépendance échoue', async () => {
        // Arrange
        jest.spyOn(repositories, 'createUser').mockRejectedValue(new Error('boom'));

        // Act
        const res = await register({ email: uniqueEmail() });

        // Assert
        expect(res.status).toBe(500);
        expect(res.body).toMatchObject({
            success: false,
            statusCode: 500,
            data: null,
        });
    });
});
