/** Assemble le payload de création d'un utilisateur. */
exports.buildUserCreatePayload = ({
    name,
    email,
    passwordHash
}) => ({
    name,
    email,
    passwordHash,
});
