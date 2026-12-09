const express = require('express');
const request = require('supertest');

const { createRateLimiter } = require('../../middlewares/rateLimit.middleware');

describe('middlewares/rateLimit', () => {
    const buildApp = (options) => {
        const app = express();
        app.get('/ping', createRateLimiter(options), (req, res) =>
            res.json({ ok: true }),
        );

        return app;
    };

    it('laisse passer les requêtes sous la limite', async () => {
        // Arrange
        const app = buildApp({ max: 2, windowMs: 60_000 });

        // Act & Assert
        await request(app).get('/ping').expect(200);
        await request(app).get('/ping').expect(200);
    });

    it('renvoie une enveloppe 429 au-delà de la limite', async () => {
        // Arrange
        const app = buildApp({ max: 2, windowMs: 60_000 });
        await request(app).get('/ping').expect(200);
        await request(app).get('/ping').expect(200);

        // Act
        const res = await request(app).get('/ping');

        // Assert
        expect(res.status).toBe(429);
        expect(res.body).toEqual({
            success: false,
            statusCode: 429,
            message: 'Trop de requêtes. Réessayez plus tard.',
            data: null,
        });
    });
});
