const services = require('../../../src/services');
const helpers = require('../../../src/helpers');
const repositories = require('../../../src/repositories');
const views = require('../../../src/views');
const {
    buildRegisterPayload,
    buildUser,
} = require('../../fixtures/users.fixture');

describe('services/auth.service', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('orchestre la préparation puis la création', async () => {
        // Arrange
        const data = buildRegisterPayload();
        const payload = {
            name: data.name,
            email: data.email,
            passwordHash: 'hashed',
        };
        const user = buildUser({ name: data.name, email: data.email });
        const prepare = jest
            .spyOn(helpers, 'prepareRegistration')
            .mockResolvedValue(payload);
        const create = jest
            .spyOn(repositories, 'createUser')
            .mockResolvedValue(user);

        // Act
        const result = await services.registerUser(data);

        // Assert
        expect(prepare).toHaveBeenCalledWith(data);
        expect(create).toHaveBeenCalledWith(payload, views.USER_PUBLIC_VIEW);
        expect(result).toBe(user);
    });

    it('propage l’erreur du helper sans créer l’utilisateur', async () => {
        // Arrange
        const error = new Error('boom');
        jest.spyOn(helpers, 'prepareRegistration').mockRejectedValue(error);
        const create = jest.spyOn(repositories, 'createUser');

        // Act
        const promise = services.registerUser({});

        // Assert
        await expect(promise).rejects.toBe(error);
        expect(create).not.toHaveBeenCalled();
    });
});
