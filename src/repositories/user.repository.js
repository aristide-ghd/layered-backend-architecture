const { prisma } = require('../../lib/prisma');
const views = require('../views');

/** Accès aux données User via Prisma, avec projection appliquée par la vue. */

exports.findUserByEmail = (email, select = views.USER_PUBLIC_VIEW) =>
    prisma.user.findUnique({
        where: { email },
        select,
    });

exports.createUser = (data) =>
    prisma.user.create({
        data,
        select: views.USER_PUBLIC_VIEW,
    });
