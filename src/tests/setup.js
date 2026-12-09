const fs = require('fs');
const path = require('path');

/**
 * Charge `.env.test` s'il existe, sans écraser les variables déjà définies.
 * À défaut, la configuration de test retombe sur `.env` (base de dev locale).
 */
const envTestPath = path.resolve(process.cwd(), '.env.test');
if (fs.existsSync(envTestPath)) {
    require('dotenv').config({ path: envTestPath });
}

jest.setTimeout(30000);
