const { prisma } = require('../../lib/prisma');
const views = require('../views');

/** Accès aux données User via Prisma, avec projection appliquée par la vue. */

exports.findByEmail = (email, select = views.USER_PUBLIC_VIEW) => prisma.user.findUnique({
    where: { email },
    select,
});

exports.create = (data) => prisma.user.create({
    data,
    select: views.USER_PUBLIC_VIEW,
});
