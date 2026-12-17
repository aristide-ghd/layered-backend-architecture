# layered-backend-architecture

Projet de démonstration d'une **architecture backend en couches** (n-tier) avec
responsabilité unique par couche, sens de dépendance strict et persistance isolée
dans les repositories.

**Domaine d'exemple :** gestion de prêts de bibliothèque — livres, membres, prêts,
règles métier (quota, disponibilité, retards, amendes).

> Ce projet illustre du _layered_ classique (`package-by-layer` + _Service Layer
> pattern_). Ce **n'est pas** de la Clean/Hexagonal Architecture stricte. Voir
> [`docs/architecture/architecture-projet.md`](docs/architecture/architecture-projet.md).

## Documentation

Documentation détaillée de l'API dans [`docs/`](docs/README.md) :
[domaine auth](docs/api/auth/README.md), [guide auth](docs/api/auth/GUIDE.md),
[endpoint d'inscription](docs/api/auth/01-authentication.md),
[conventions](docs/api/conventions.md), [erreurs](docs/errors/reference-erreurs.md),
[changelog](CHANGELOG.md).

Guides transverses :

- [Gestion centralisée des erreurs](docs/errors/guide-gestion-erreurs-centralisee.md) et son
  [implémentation dans le projet](docs/errors/implementation-erreurs-layered-backend.md)
- [Intégration Prettier](docs/tooling/guide-integration-prettier.md) et son
  [implémentation dans le projet](docs/tooling/implementation-prettier-layered-backend.md)
- [Validation des données](docs/validation/validation-donnees.md)
- [Intégration email](docs/email/guide-integration-email.md) et son
  [implémentation dans le projet](docs/email/implementation-email-layered-backend.md)
- [Intégration Jest](docs/testing/guide-integration-jest.md) et son
  [implémentation dans le projet](docs/testing/implementation-jest-layered-backend.md)
- [Documentation API par domaine](docs/api/README.md)
- [Protocole de mise à jour IA](docs/internal/ai-update-protocol.md)

## Stack

| Domaine         | Technologie                                    |
| --------------- | ---------------------------------------------- |
| Runtime         | Node.js >= 22                                  |
| Framework       | Express 5                                      |
| Base de données | PostgreSQL                                     |
| ORM             | Prisma 7                                       |
| Validation      | Joi                                            |
| Auth            | JWT (access + refresh cookie httpOnly), argon2 |
| Sécurité        | Helmet, CORS (whitelist)                       |
| Tests           | Jest + Supertest                               |

## Démarrage

```bash
cp .env.example .env      # renseigner DATABASE_URL, JWT_ACCESS_SECRET et JWT_REFRESH_SECRET
docker compose up -d      # PostgreSQL local (optionnel si base distante type Neon)
npm install               # génère aussi le client Prisma (postinstall)
npm run db:migrate        # crée/applique la première migration
npm run dev               # http://localhost:3000
```

> Base distante (Neon, Supabase…) : remplacez simplement `DATABASE_URL` dans
> `.env` par la chaîne de connexion fournie, et ignorez `docker compose up -d`.

Le serveur expose `GET /` (« API is running ») et monte l'API sous `/api/v1`.

## Scripts

| Commande                   | Description                                  |
| -------------------------- | -------------------------------------------- |
| `npm run dev`              | Serveur en développement (`node --watch`)    |
| `npm start`                | Serveur en production                        |
| `npm run build`            | `prisma generate` + `prisma migrate deploy`  |
| `npm run db:migrate`       | Crée/applique une migration en développement |
| `npm run db:deploy`        | Applique les migrations en attente           |
| `npm run db:push`          | Pousse le schéma sans migration              |
| `npm run db:studio`        | Prisma Studio                                |
| `npm test`                 | Suite complète Jest (`--runInBand`)          |
| `npm run test:unit`        | Tests unitaires seuls (sans base ni réseau)  |
| `npm run test:unit:watch`  | Tests unitaires en mode watch                |
| `npm run test:integration` | Tests d'intégration HTTP et base             |
| `npm run test:watch`       | Suite complète en mode watch                 |
| `npm run test:coverage`    | Tests + couverture (seuil global 70 %)       |
| `npm run test:ci`          | Tests CI (`--ci --coverage --runInBand`)     |
| `npm run format`           | Formate tout le dépôt avec Prettier          |
| `npm run format:check`     | Vérifie la conformité Prettier sans écrire   |

Le rapport de couverture HTML est généré dans `coverage/lcov-report/index.html`
par `npm run test:coverage`. L'organisation des tests (projets Jest `unit` et
`integration`, environnements et conventions) est détaillée dans
[`tests/README.md`](tests/README.md).

Avant chaque commit, **husky** exécute **lint-staged**, qui formate avec Prettier
les fichiers JavaScript, JSON, Markdown, HTML et CSS stagés.

## Architecture en un coup d'œil

```text
HTTP
 ↓
routes → middlewares / validators
 ↓
controllers          (adaptation HTTP)
 ↓
services             (orchestration d'un cas d'usage)
 ↓
rules / helpers / builders   (métier)
 ↓
repositories         (accès aux données)
 ↓
lib/prisma → PostgreSQL
```

| Couche          | Responsabilité unique                                                         |
| --------------- | ----------------------------------------------------------------------------- |
| `routes/`       | Déclarer les endpoints et brancher les middlewares.                           |
| `middlewares/`  | Traitement transversal HTTP (validation, erreurs, auth…).                     |
| `validators/`   | Vérifier la forme des entrées (Joi).                                          |
| `controllers/`  | Lire `req`, appeler un service, écrire `res`.                                 |
| `services/`     | Orchestrer : enchaîner les opérations, sans logique métier.                   |
| `repositories/` | Seule couche qui parle à Prisma.                                              |
| `rules/`        | Vérifier une règle métier et lever une erreur typée.                          |
| `helpers/`      | Porter un traitement métier réutilisable et conditionnel.                     |
| `builders/`     | Assembler un objet prêt à persister.                                          |
| `views/`        | Définir les projections de lecture (`select`) utilisées par les repositories. |
| `utils/`        | Fonctions techniques génériques.                                              |
| `errors/`       | `AppError`, codes et fabriques d'erreurs.                                     |
| `integrations/` | Adaptateurs vers des systèmes externes.                                       |
| `constants/`    | Valeurs partagées (statuts HTTP, enums…).                                     |

Détail complet des frontières et du sens des dépendances :
[`docs/architecture/architecture-projet.md`](docs/architecture/architecture-projet.md).

## Structure

```text
.
├── lib/prisma.js          # client Prisma (frontière d'I/O)
├── prisma/schema.prisma   # modèles : User, Book, Member, Loan
├── server.js              # point d'entrée HTTP
├── src/
│   ├── app.js             # assemblage Express
│   ├── config/            # configuration validée (Joi)
│   ├── constants/
│   ├── errors/
│   ├── middlewares/
│   ├── routes/
│   ├── controllers/       # adaptation HTTP
│   ├── services/          # orchestration et notifiers
│   ├── repositories/      # accès Prisma
│   ├── rules/
│   ├── helpers/
│   ├── builders/
│   ├── views/             # projections de lecture (select)
│   ├── validators/
│   ├── integrations/      # providers email et templates
│   └── utils/
└── tests/                 # fixtures, fakes, unit, integration
```

## Statut

Socle en place : configuration validée, gestion centralisée des erreurs,
middlewares transverses et schéma Prisma.

Le domaine `auth` est en cours : inscription (`POST /api/v1/auth/register`) avec
hachage argon2, génération et persistance du code OTP, puis envoi par email.
À venir : connexion et session JWT, endpoint de vérification d'email ; les autres
domaines (`books`, `members`, `loans`) restent à implémenter.
