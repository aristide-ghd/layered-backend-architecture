const services = require('../../../src/services');
const notifications = require('../../../src/services/notifications');
const helpers = require('../../../src/helpers');
const repositories = require('../../../src/repositories');
const views = require('../../../src/views');
const { buildRegisterPayload, buildUser } = require('../../fixtures/users.fixture');

describe('services/auth.service', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('orchestre la préparation, la création, le code de vérification puis la notification', async () => {
        // Arrange
        const data = buildRegisterPayload();
        const payload = {
            name: data.name,
            email: data.email,
            passwordHash: 'hashed',
        };
        const user = buildUser({ name: data.name, email: data.email });
        const prepare = jest.spyOn(helpers, 'prepareRegistration').mockResolvedValue(payload);
        const create = jest.spyOn(repositories, 'createUser').mockResolvedValue(user);
        const createCode = jest
            .spyOn(helpers, 'createEmailVerificationCode')
            .mockResolvedValue({ code: '123456', expiresInMinutes: 10 });
        const notify = jest.spyOn(notifications, 'notifyEmailVerificationCode').mockResolvedValue(true);

        // Act
        const result = await services.registerUser(data);

        // Assert
        expect(prepare).toHaveBeenCalledWith(data);
        expect(create).toHaveBeenCalledWith(payload, views.USER_PUBLIC_VIEW);
        expect(createCode).toHaveBeenCalledWith({ user });
        expect(notify).toHaveBeenCalledWith({
            user,
            code: '123456',
            expiresInMinutes: 10,
        });
        expect(prepare.mock.invocationCallOrder[0]).toBeLessThan(create.mock.invocationCallOrder[0]);
        expect(create.mock.invocationCallOrder[0]).toBeLessThan(createCode.mock.invocationCallOrder[0]);
        expect(createCode.mock.invocationCallOrder[0]).toBeLessThan(notify.mock.invocationCallOrder[0]);
        expect(result).toBe(user);
    });

    it('propage l’erreur du helper sans créer l’utilisateur', async () => {
        // Arrange
        const error = new Error('boom');
        jest.spyOn(helpers, 'prepareRegistration').mockRejectedValue(error);
        const create = jest.spyOn(repositories, 'createUser');
        const createCode = jest.spyOn(helpers, 'createEmailVerificationCode');
        const notify = jest.spyOn(notifications, 'notifyEmailVerificationCode');

        // Act
        const promise = services.registerUser({});

        // Assert
        await expect(promise).rejects.toBe(error);
        expect(create).not.toHaveBeenCalled();
        expect(createCode).not.toHaveBeenCalled();
        expect(notify).not.toHaveBeenCalled();
    });

    it('propage l’erreur de création du code sans envoyer d’email', async () => {
        // Arrange
        const data = buildRegisterPayload();
        const user = buildUser({ name: data.name, email: data.email });
        const error = new Error('otp failure');
        jest.spyOn(helpers, 'prepareRegistration').mockResolvedValue({});
        jest.spyOn(repositories, 'createUser').mockResolvedValue(user);
        jest.spyOn(helpers, 'createEmailVerificationCode').mockRejectedValue(error);
        const notify = jest.spyOn(notifications, 'notifyEmailVerificationCode');

        // Act
        const promise = services.registerUser(data);

        // Assert
        await expect(promise).rejects.toBe(error);
        expect(notify).not.toHaveBeenCalled();
    });
});
