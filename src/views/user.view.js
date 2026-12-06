/**
 * Projections de lecture du modèle User.
 *
 * Objets descriptifs passés au `select` Prisma. Importés uniquement par les
 * repositories : aucune logique, aucune I/O, aucune connaissance de HTTP.
 */
const USER_PUBLIC_VIEW = {
    id: true,
    name: true,
    email: true,
    role: true,
    createdAt: true,
    updatedAt: true,
};

module.exports = { USER_PUBLIC_VIEW };
