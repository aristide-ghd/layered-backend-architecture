const repositories = require('../repositories');
const utils = require('../utils');
const rules = require('../rules');
const builders = require('../builders');
const views = require('../views');

/** Prépare l'inscription : vérifie l'email, hache le mot de passe et assemble le payload. */
exports.prepareRegistration = async ({ name, email, password }) => {
    const existingUser = await repositories.findUserByEmail(
        email,
        views.USER_PUBLIC_VIEW,
    );
    rules.assertEmailAvailable(existingUser);

    const passwordHash = await utils.hash(password);

    return builders.buildUserCreatePayload({ name, email, passwordHash });
};
