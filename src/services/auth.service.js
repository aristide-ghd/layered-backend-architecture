const repositories = require('../repositories');
const helpers = require('../helpers');

/** Enchaîne la préparation de l'inscription puis crée l'utilisateur. */
exports.register = async (data) => {
    const payload = await helpers.prepareRegistration(data);

    return repositories.createUser(payload);
};
