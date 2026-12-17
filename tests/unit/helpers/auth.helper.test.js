const helpers = require('../../../src/helpers');
const repositories = require('../../../src/repositories');
const utils = require('../../../src/utils');
const builders = require('../../../src/builders');
const views = require('../../../src/views');
const errors = require('../../../src/errors');
const config = require('../../../src/config');
const { buildRegisterPayload } = require('../../fixtures/users.fixture');

describe('helpers/auth.helper', () => {
    afterEach(() => {
        jest.useRealTimers();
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
        const find = jest.spyOn(repositories, 'findUserByEmail').mockResolvedValue(null);
        const hash = jest.spyOn(utils, 'hash').mockResolvedValue('hashed');
        const build = jest.spyOn(builders, 'buildUserCreatePayload').mockReturnValue(hashedPayload);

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

    it('génère, hache et persiste un code de vérification email', async () => {
        // Arrange
        jest.useFakeTimers().setSystemTime(new Date('2026-12-17T12:00:00.000Z'));
        const user = { id: 'user-1' };
        const expiresAt = new Date('2026-12-17T12:10:00.000Z');
        const payload = {
            userId: 'user-1',
            codeHash: 'otp-hash',
            purpose: 'EMAIL_VERIFICATION',
            expiresAt,
        };
        const generate = jest.spyOn(utils, 'generateOtpCode').mockReturnValue('001234');
        const hash = jest.spyOn(utils, 'hashOtpCode').mockResolvedValue('otp-hash');
        const build = jest.spyOn(builders, 'buildOtpCodeCreatePayload').mockReturnValue(payload);
        const create = jest.spyOn(repositories, 'createOtpCode').mockResolvedValue({ id: 'otp-1' });

        // Act
        const result = await helpers.createEmailVerificationCode({ user });

        // Assert
        expect(generate).toHaveBeenCalledWith(config.otp.codeLength);
        expect(hash).toHaveBeenCalledWith('001234');
        expect(build).toHaveBeenCalledWith({
            userId: 'user-1',
            codeHash: 'otp-hash',
            purpose: 'EMAIL_VERIFICATION',
            expiresAt,
        });
        expect(create).toHaveBeenCalledWith(payload);
        expect(result).toEqual({
            code: '001234',
            expiresInMinutes: config.otp.ttlMinutes,
        });
    });
});
