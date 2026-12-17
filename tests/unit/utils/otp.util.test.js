const crypto = require('crypto');
const argon2 = require('argon2');
const utils = require('../../../src/utils');

describe('utils/otp.util', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('génère un code numérique de la longueur demandée en conservant les zéros initiaux', () => {
        // Arrange
        const spy = jest.spyOn(crypto, 'randomInt');
        [0, 0, 1, 2, 3, 4].forEach((value) => spy.mockReturnValueOnce(value));

        // Act
        const code = utils.generateOtpCode(6);

        // Assert
        expect(code).toBe('001234');
        expect(spy).toHaveBeenCalledTimes(6);
        expect(spy).toHaveBeenNthCalledWith(1, 0, 10);
    });

    it('hache le code avec argon2 sans stocker le code en clair', async () => {
        // Act
        const hash = await utils.hashOtpCode('001234');

        // Assert
        expect(hash).not.toBe('001234');
        await expect(argon2.verify(hash, '001234')).resolves.toBe(true);
    });
});
