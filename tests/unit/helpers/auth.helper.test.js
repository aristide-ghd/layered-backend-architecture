const helpers = require('../../../src/helpers');
const repositories = require('../../../src/repositories');
const utils = require('../../../src/utils');
const builders = require('../../../src/builders');
const views = require('../../../src/views');
const errors = require('../../../src/errors');
const { buildRegisterPayload } = require('../../fixtures/users.fixture');

describe('helpers/auth.helper', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('prépare le payload quand l’email est libre', async () => {
        // Arrange
        const data = buildRegisterPayload();
        const hashedPayload = {
            name: data.name,
            email: data.email,
            passwordHash: 'hashed',
        };
        const find = jest
            .spyOn(repositories, 'findUserByEmail')
            .mockResolvedValue(null);
        const hash = jest.spyOn(utils, 'hash').mockResolvedValue('hashed');
        const build = jest
            .spyOn(builders, 'buildUserCreatePayload')
            .mockReturnValue(hashedPayload);

        // Act
        const result = await helpers.prepareRegistration(data);

        // Assert
        expect(find).toHaveBeenCalledWith(data.email, views.USER_PUBLIC_VIEW);
        expect(hash).toHaveBeenCalledWith(data.password);
        expect(build).toHaveBeenCalledWith({
            name: data.name,
            email: data.email,
            passwordHash: 'hashed',
        });
        expect(result).toEqual(hashedPayload);
    });

    it('lève une erreur si l’email existe sans hacher le mot de passe', async () => {
        // Arrange
        const data = buildRegisterPayload();
        jest.spyOn(repositories, 'findUserByEmail').mockResolvedValue({
            id: 'existing',
        });
        const hash = jest.spyOn(utils, 'hash');

        // Act
        const promise = helpers.prepareRegistration(data);

        // Assert
        await expect(promise).rejects.toBeInstanceOf(errors.AppError);
        expect(hash).not.toHaveBeenCalled();
    });
});
