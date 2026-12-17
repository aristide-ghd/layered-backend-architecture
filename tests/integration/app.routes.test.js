const request = require('supertest');

const app = require('../../src/app');

describe('API intégration — routes applicatives (sans base)', () => {
    it('GET / répond "API is running"', async () => {
        // Act
        const res = await request(app).get('/');

        // Assert
        expect(res.status).toBe(200);
        expect(res.text).toBe('API is running');
    });

    it('renvoie 404 sur une route inconnue', async () => {
        // Act
        const res = await request(app).get('/api/v1/route-inconnue');

        // Assert
        expect(res.status).toBe(404);
        expect(res.body).toMatchObject({ success: false, statusCode: 404 });
    });
});
