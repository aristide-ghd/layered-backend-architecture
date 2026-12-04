require('dotenv').config();

const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

/**
 * Frontière d'I/O avec la base de données.
 *
 * Seuls les repositories importent ce client. Aucune autre couche
 * (controller, service, rule, helper, builder) ne doit le connaître.
 */
const connectionString = process.env.DATABASE_URL;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

module.exports = { prisma };
