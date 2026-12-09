const { prisma } = require('../../../lib/prisma');

/**
 * Supprime ciblé des utilisateurs créés par les tests (pas de TRUNCATE global).
 */
const deleteUsers = async (ids = []) => {
    for (const id of ids.splice(0)) {
        await prisma.user.delete({ where: { id } }).catch(() => {});
    }
};

module.exports = { deleteUsers };
