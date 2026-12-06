const authService = require('../services/auth.service');
const { HTTP_STATUS } = require('../constants');

/**
 * Adaptation HTTP du cas d'usage d'inscription.
 *
 * Lit la requête, appelle le service, écrit la réponse. Aucune logique métier.
 */
exports.register = async (req, res) => {
    const user = await authService.register(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
        success: true,
        statusCode: HTTP_STATUS.CREATED,
        message: 'Utilisateur créé avec succès.',
        data: user,
    });
};
