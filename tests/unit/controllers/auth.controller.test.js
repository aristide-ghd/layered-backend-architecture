const controllers = require('../../../src/controllers');
const services = require('../../../src/services');
const {
    buildUser,
    buildRegisterPayload,
} = require('../../fixtures/users.fixture');
const { buildRes } = require('../../helpers/http.helper');

describe('controllers/auth.controller', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('répond 201 avec l’enveloppe de succès', async () => {
        // Arrange
        const user = buildUser();
        const register = jest
            .spyOn(services, 'registerUser')
            .mockResolvedValue(user);
        const req = { body: buildRegisterPayload() };
        const res = buildRes();

        // Act
        await controllers.registerUser(req, res);

        // Assert
        expect(register).toHaveBeenCalledWith(req.body);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            success: true,
            statusCode: 201,
            message: 'Utilisateur créé avec succès.',
            data: user,
        });
    });

    it('propage le rejet du service (Express 5)', async () => {
        // Arrange
        const error = new Error('boom');
        jest.spyOn(services, 'registerUser').mockRejectedValue(error);

        // Act
        const promise = controllers.registerUser({ body: {} }, buildRes());

        // Assert
        await expect(promise).rejects.toBe(error);
    });
});
