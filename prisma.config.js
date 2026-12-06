require('dotenv').config();

const { defineConfig } = require('prisma/config');

/**
 * URL de repli utilisée uniquement par les commandes qui ne se connectent pas
 * (ex. `prisma generate`). Le runtime exige une vraie DATABASE_URL via
 * `src/config/env.js`, qui échoue au démarrage si elle est absente.
 */
const databaseUrl =
    process.env.DATABASE_URL ||
    'postgresql://user:password@localhost:5433/layered_backend?schema=public';

module.exports = defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
    },
    datasource: {
        url: databaseUrl,
    },
});
