const errors = require('../../errors');

describe('errors/domains/common.errors', () => {
    it.each([
        ['validationError', 400, 'VALIDATION_ERROR'],
        ['invalidFormatError', 400, 'INVALID_FORMAT'],
        ['unauthorizedError', 401, 'UNAUTHORIZED'],
        ['forbiddenError', 403, 'FORBIDDEN'],
        ['tooManyRequestsError', 429, 'TOO_MANY_REQUESTS'],
        ['resourceNotFoundError', 404, 'RESOURCE_NOT_FOUND'],
        ['resourceAlreadyExistsError', 409, 'RESOURCE_ALREADY_EXISTS'],
        ['serverError', 500, 'SERVER_ERROR'],
    ])(
        '%s applique les valeurs par défaut',
        (factory, statusCode, errorCode) => {
            // Act
            const error = errors[factory]();

            // Assert
            expect(error).toBeInstanceOf(errors.AppError);
            expect(error.statusCode).toBe(statusCode);
            expect(error.errorCode).toBe(errorCode);
            expect(typeof error.message).toBe('string');
            expect(error.isOperational).toBe(true);
        },
    );

    it('utilise les valeurs fournies quand elles sont passées', () => {
        // Act
        const error = errors.validationError('Message custom', 'CUSTOM_CODE');

        // Assert
        expect(error.message).toBe('Message custom');
        expect(error.errorCode).toBe('CUSTOM_CODE');
    });
});
