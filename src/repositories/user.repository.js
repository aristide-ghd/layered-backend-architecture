const { prisma } = require('../../lib/prisma');
const { USER_PUBLIC_VIEW } = require('../views/user.view');

/**
 * Accès aux données du modèle User.
 *
 * Seule couche qui parle à Prisma pour les utilisateurs. Aucune règle métier,
 * aucune connaissance de HTTP. La projection de lecture est fournie par les
 * vues et appliquée via `select`.
 */

exports.findByEmail = (email, select = USER_PUBLIC_VIEW) => prisma.user.findUnique({
    where: { email },
    select,
});

exports.create = (data) => prisma.user.create({
    data,
    select: USER_PUBLIC_VIEW,
});
