/** Assemble le payload de création d'un utilisateur. */
exports.build = ({
    name,
    email,
    passwordHash
}) => ({
    name,
    email,
    passwordHash,
});
