const { prisma } = require('../../lib/prisma');

/**
 * Recherche un utilisateur par son email, avec la projection fournie.
 */
exports.findUserByEmail = (email, views) =>
    prisma.user.findUnique({
        where: { email },
        select: views,
    });

/**
 * Crée un utilisateur, avec la projection fournie.
 */
exports.createUser = (data, views) =>
    prisma.user.create({
        data,
        select: views,
    });
