const repositories = require('../repositories');
const helpers = require('../helpers');

/** Orchestration du cas d'usage d'inscription. */
exports.register = async (data) => {
    const payload = await helpers.prepareRegistration(data);

    return repositories.create(payload);
};
