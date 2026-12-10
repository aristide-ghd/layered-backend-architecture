const { notFound } = require('../../../src/middlewares/notFound.middleware');
const errors = require('../../../src/errors');

describe('middlewares/notFound', () => {
    it('transmet une AppError 404 avec le code ROUTE_NOT_FOUND', () => {
        // Arrange
        const next = jest.fn();

        // Act
        notFound({ originalUrl: '/inconnu' }, {}, next);

        // Assert
        const error = next.mock.calls[0][0];
        expect(error).toBeInstanceOf(errors.AppError);
        expect(error.statusCode).toBe(404);
        expect(error.errorCode).toBe(errors.ERROR_CODES.ROUTE_NOT_FOUND);
    });
});
