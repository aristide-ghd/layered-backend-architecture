const Joi = require('joi');

const validate = require('../../../src/middlewares/joi.middleware');
const errors = require('../../../src/errors');

describe('middlewares/joi.middleware', () => {
    const schema = Joi.object({
        email: Joi.string().trim().lowercase().email().required(),
    });

    it('valide et transforme le body puis appelle next', () => {
        // Arrange
        const req = { body: { email: '  TEST@Example.com ' } };
        const next = jest.fn();

        // Act
        validate(schema)(req, {}, next);

        // Assert
        expect(next).toHaveBeenCalledWith();
        expect(req.body.email).toBe('test@example.com');
    });

    it('transmet une AppError 400 si la validation échoue', () => {
        // Arrange
        const req = { body: { email: 'pas-un-email' } };
        const next = jest.fn();

        // Act
        validate(schema)(req, {}, next);

        // Assert
        const error = next.mock.calls[0][0];
        expect(error).toBeInstanceOf(errors.AppError);
        expect(error.statusCode).toBe(400);
        expect(error.errorCode).toBe(errors.ERROR_CODES.VALIDATION_ERROR);
    });

    it('fige la valeur validée de req.query', () => {
        // Arrange
        const querySchema = Joi.object({
            page: Joi.number().integer().default(1),
        });
        const req = { query: {} };
        const next = jest.fn();

        // Act
        validate(querySchema, 'query')(req, {}, next);

        // Assert
        expect(next).toHaveBeenCalledWith();
        expect(req.query.page).toBe(1);
    });
});
