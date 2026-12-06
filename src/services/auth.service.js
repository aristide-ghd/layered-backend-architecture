const repositories = require('../repositories');
const helpers = require('../helpers');
const views = require('../views');

/** Enchaîne la préparation de l'inscription puis crée l'utilisateur. */
exports.registerUser = async (data) => {
    const payload = await helpers.prepareRegistration(data);

    return repositories.createUser(payload, views.USER_PUBLIC_VIEW);
};
