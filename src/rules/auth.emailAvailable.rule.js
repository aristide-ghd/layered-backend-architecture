const errors = require('../errors');

/** Lève une erreur si l'email est déjà utilisé. */
exports.assertEmailAvailable = (existingUser) => {
    if (existingUser) {
        throw errors.emailAlreadyExistsError();
    }
};
