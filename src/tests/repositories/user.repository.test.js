const { prisma } = require('../../../lib/prisma');
const repositories = require('../../repositories');
const views = require('../../views');
const { uniqueEmail } = require('../fixtures/users.fixture');
const { deleteUsers } = require('../helpers/db.helper');

describe('repositories/user.repository (intégration)', () => {
    const createdIds = [];

    afterEach(async () => {
        await deleteUsers(createdIds);
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('crée puis retrouve un utilisateur par email', async () => {
        // Arrange
        const email = uniqueEmail();

        // Act
        const created = await repositories.createUser(
            { name: 'Test User', email, passwordHash: 'hash' },
            views.USER_PUBLIC_VIEW,
        );
        createdIds.push(created.id);

        const found = await repositories.findUserByEmail(
            email,
            views.USER_PUBLIC_VIEW,
        );

        // Assert
        expect(created).toMatchObject({ name: 'Test User', email });
        expect(created.id).toBeDefined();
        expect(created).not.toHaveProperty('passwordHash');
        expect(found).toMatchObject({ id: created.id, email });
        expect(found).not.toHaveProperty('passwordHash');
    });

    it('renvoie null pour un email inconnu', async () => {
        // Act
        const found = await repositories.findUserByEmail(
            uniqueEmail(),
            views.USER_PUBLIC_VIEW,
        );

        // Assert
        expect(found).toBeNull();
    });

    it('lève une erreur P2002 si l’email existe déjà', async () => {
        // Arrange
        const email = uniqueEmail();
        const created = await repositories.createUser(
            { name: 'Test User', email, passwordHash: 'hash' },
            views.USER_PUBLIC_VIEW,
        );
        createdIds.push(created.id);

        // Act
        let thrown;

        try {
            await repositories.createUser(
                { name: 'Autre', email, passwordHash: 'hash' },
                views.USER_PUBLIC_VIEW,
            );
        } catch (error) {
            thrown = error;
        }

        // Assert
        expect(thrown?.code).toBe('P2002');
    });
});
