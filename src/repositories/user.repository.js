const { prisma } = require('../../lib/prisma');
const views = require('../views');

/**
 * Accès aux données du modèle User.
 *
 * Seule couche qui parle à Prisma pour les utilisateurs. Aucune règle métier,
 * aucune connaissance de HTTP. La projection de lecture est fournie par les
 * vues et appliquée via `select`.
 */

exports.findByEmail = (email, select = views.USER_PUBLIC_VIEW) => prisma.user.findUnique({
    where: { email },
    select,
});

exports.create = (data) => prisma.user.create({
    data,
    select: views.USER_PUBLIC_VIEW,
});
