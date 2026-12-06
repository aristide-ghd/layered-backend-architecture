const { prisma } = require('../../lib/prisma');

/** Accès aux données User via Prisma, avec projection (select) fournie par l'appelant. */

exports.findUserByEmail = (email, views) =>
    prisma.user.findUnique({
        where: { email },
        select: views,
    });

exports.createUser = (data, views) =>
    prisma.user.create({
        data,
        select: views,
    });
