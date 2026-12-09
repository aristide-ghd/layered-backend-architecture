const config = require('../../config');
const errors = require('../../errors');
const { errorHandler } = require('../../middlewares/errorHandler.middleware');
const { buildRes } = require('../helpers/http.helper');

describe('middlewares/errorHandler', () => {
    const initialNodeEnv = config.nodeEnv;

    afterEach(() => {
        config.nodeEnv = initialNodeEnv;
    });

    it('traduit une AppError en réponse JSON normalisée', () => {
        // Arrange
        const res = buildRes();
        const error = errors.resourceNotFoundError('Introuvable.');

        // Act
        errorHandler(error, { originalUrl: '/x' }, res, jest.fn());

        // Assert
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            statusCode: 404,
            message: 'Introuvable.',
            data: null,
        });
    });

    it('renvoie 500 pour une erreur technique', () => {
        // Arrange
        const res = buildRes();

        // Act
        errorHandler(new Error('boom'), { originalUrl: '/x' }, res, jest.fn());

        // Assert
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: false,
                statusCode: 500,
                message: 'boom',
                data: null,
            }),
        );
    });

    it('masque le détail d’une erreur technique en production', () => {
        // Arrange
        config.nodeEnv = 'production';
        const res = buildRes();

        // Act
        errorHandler(
            new Error('secret detail'),
            { originalUrl: '/x' },
            res,
            jest.fn(),
        );

        // Assert
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            statusCode: 500,
            message: 'Erreur serveur interne.',
            data: null,
        });
    });

    it('conserve le message d’une AppError en production', () => {
        // Arrange
        config.nodeEnv = 'production';
        const res = buildRes();

        // Act
        errorHandler(
            errors.resourceNotFoundError('Introuvable.'),
            { originalUrl: '/x' },
            res,
            jest.fn(),
        );

        // Assert
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ message: 'Introuvable.' }),
        );
    });

    it('ajoute les détails de debug uniquement en développement', () => {
        // Arrange
        config.nodeEnv = 'development';
        const res = buildRes();

        // Act
        errorHandler(
            errors.resourceNotFoundError('Introuvable.'),
            { originalUrl: '/x' },
            res,
            jest.fn(),
        );

        // Assert
        const body = res.json.mock.calls[0][0];
        expect(body.debug).toBeDefined();
        expect(body.debug.code).toBe(errors.ERROR_CODES.RESOURCE_NOT_FOUND);
        expect(body.debug.path).toBe('/x');
    });

    it('log l’erreur technique en développement', () => {
        // Arrange
        config.nodeEnv = 'development';
        const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

        // Act
        errorHandler(
            new Error('boom'),
            { originalUrl: '/x' },
            buildRes(),
            jest.fn(),
        );

        // Assert
        expect(spy).toHaveBeenCalled();
    });

    it('délègue à next si les en-têtes sont déjà envoyés', () => {
        // Arrange
        const res = buildRes();
        res.headersSent = true;
        const next = jest.fn();
        const error = new Error('boom');

        // Act
        errorHandler(error, { originalUrl: '/x' }, res, next);

        // Assert
        expect(next).toHaveBeenCalledWith(error);
        expect(res.status).not.toHaveBeenCalled();
    });
});
