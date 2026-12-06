const authService = require('../services/auth.register.service');
const { HTTP_STATUS } = require('../constants');

/** Adaptation HTTP de l'inscription : lit la requête, appelle le service, répond. */
exports.register = async (req, res) => {
    const user = await authService.register(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
        success: true,
        statusCode: HTTP_STATUS.CREATED,
        message: 'Utilisateur créé avec succès.',
        data: user,
    });
};
