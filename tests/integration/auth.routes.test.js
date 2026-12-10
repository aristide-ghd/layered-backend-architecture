const request = require('supertest');

const app = require('../../src/app');
const { prisma } = require('../../lib/prisma');
const {
    uniqueEmail,
    buildRegisterPayload,
} = require('../fixtures/users.fixture');
const { deleteUsers } = require('../helpers/db.helper');

const register = (overrides = {}) =>
    request(app)
        .post('/api/v1/auth/register')
        .send(buildRegisterPayload(overrides));

describe('API intégration (Neon dev)', () => {
    const createdIds = [];

    const cleanup = async () => {
        await deleteUsers(createdIds);
    };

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
});
