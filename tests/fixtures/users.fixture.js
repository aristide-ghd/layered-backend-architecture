const uniqueEmail = (prefix = 'test') =>
    `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.com`;

const buildRegisterPayload = (overrides = {}) => ({
    name: 'Alice',
    email: uniqueEmail(),
    password: 'secret123',
    ...overrides,
});

const buildUser = (overrides = {}) => ({
    id: 'user-1',
    name: 'Alice',
    email: 'alice@example.com',
    tokenVersion: 0,
    ...overrides,
});

module.exports = { uniqueEmail, buildRegisterPayload, buildUser };
