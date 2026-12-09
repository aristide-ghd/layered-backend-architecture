# layered-backend-architecture

Projet de démonstration d'une **architecture backend en couches** (n-tier) avec
responsabilité unique par couche, sens de dépendance strict et persistance isolée
dans les repositories.

**Domaine d'exemple :** gestion de prêts de bibliothèque — livres, membres, prêts,
règles métier (quota, disponibilité, retards, amendes).

> Ce projet illustre du _layered_ classique (`package-by-layer` + _Service Layer
> pattern_). Ce **n'est pas** de la Clean/Hexagonal Architecture stricte. Voir
> [`src/ARCHITECTURE.md`](src/ARCHITECTURE.md).

## Documentation

Documentation détaillée de l'API dans [`docs/`](docs/README.md) :
[domaine auth](docs/domains/auth/README.md), [guide auth](docs/domains/auth/GUIDE.md),
[endpoint d'inscription](docs/domains/auth/api/01-authentication.md),
[conventions](docs/reference/conventions.md), [erreurs](docs/reference/errors.md),
[changelog](docs/CHANGELOG.md).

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
cp .env.example .env      # renseigner DATABASE_URL et les secrets JWT
docker compose up -d      # PostgreSQL local (optionnel si base distante type Neon)
npm install               # génère aussi le client Prisma (postinstall)
npm run db:migrate        # crée/applique la première migration
npm run dev               # http://localhost:3000
```

> Base distante (Neon, Supabase…) : remplacez simplement `DATABASE_URL` dans
> `.env` par la chaîne de connexion fournie, et ignorez `docker compose up -d`.

Le serveur expose `GET /` (« API is running ») et monte l'API sous `/api/v1`.

## Scripts

| Commande                | Description                                  |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Serveur en développement (`node --watch`)    |
| `npm start`             | Serveur en production                        |
| `npm run build`         | `prisma generate` + `prisma migrate deploy`  |
| `npm run db:migrate`    | Crée/applique une migration en développement |
| `npm run db:deploy`     | Applique les migrations en attente           |
| `npm run db:push`       | Pousse le schéma sans migration              |
| `npm run db:studio`     | Prisma Studio                                |
| `npm test`              | Tests Jest (`--runInBand`)                   |
| `npm run test:watch`    | Tests en mode watch                          |
| `npm run test:coverage` | Tests avec couverture (seuil global 70 %)    |
| `npm run test:ci`       | Tests CI (`--ci --coverage --runInBand`)     |

## Tests

Les tests utilisent **Jest + Supertest** (16 suites, 69 tests) et couvrent les
couches unitaires ainsi que l'API de bout en bout.

```bash
npm test                  # suite complète
npm run test:coverage     # + rapport de couverture
```

- Les tests d'intégration s'exécutent sur une **base PostgreSQL de test**
  (`DATABASE_URL`) ; le nettoyage est ciblé (suppression des seuls
  utilisateurs créés, jamais de `TRUNCATE`).
- La configuration de test peut être surchargée via un fichier `.env.test`
  optionnel : copier [`.env.test.example`](.env.test.example).
- Structure : `src/tests/<couche>/` pour les tests unitaires,
  `src/tests/integration/` pour le HTTP, avec `fixtures/` et `helpers/` partagés.

### CI

Le workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) applique les
migrations puis lance `npm run test:ci`. Il attend trois secrets de dépôt :

| Secret                    | Rôle                                      |
| ------------------------- | ----------------------------------------- |
| `TEST_DATABASE_URL`       | Branche/base PostgreSQL dédiée aux tests  |
| `TEST_JWT_ACCESS_SECRET`  | Secret d'accès (32 caractères minimum)    |
| `TEST_JWT_REFRESH_SECRET` | Secret de refresh (32 caractères minimum) |

## Sécurité

- **Helmet** : en-têtes HTTP durcis.
- **CORS** : liste blanche via `ALLOWED_ORIGINS` / `FRONTEND_URL`.
- **Rate limiting** : routes d'authentification limitées à 20 requêtes / 15 min
  par IP (`429 TOO_MANY_REQUESTS`).
- **Erreurs** : les détails des erreurs techniques sont masqués en production.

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
[`src/ARCHITECTURE.md`](src/ARCHITECTURE.md).

## Structure

```text
.
├── lib/prisma.js          # client Prisma (frontière d'I/O)
├── prisma/schema.prisma   # modèles : User, Book, Member, Loan, OtpCode
├── server.js              # point d'entrée HTTP
├── src/
│   ├── app.js             # assemblage Express
│   ├── ARCHITECTURE.md    # documentation de l'architecture
│   ├── config/            # configuration validée (Joi)
│   ├── constants/
│   ├── errors/
│   ├── middlewares/
│   ├── routes/
│   ├── controllers/       # auth
│   ├── services/          # auth
│   ├── repositories/      # user
│   ├── rules/             # email disponible
│   ├── helpers/           # hash de mot de passe
│   ├── builders/          # construction d'utilisateur
│   ├── views/             # projections de lecture (select)
│   ├── validators/        # inscription
│   ├── integrations/      # (à implémenter)
│   ├── utils/             # JWT, mot de passe
│   └── tests/
│       ├── fixtures/      # données de test
│       ├── helpers/       # HTTP, JWT, nettoyage DB
│       ├── setup.js       # charge .env.test si présent
│       ├── <couche>/      # tests unitaires par couche
│       └── integration/   # tests HTTP (Supertest)
└── .github/workflows/     # CI
```

## Statut

L'inscription (`POST /api/v1/auth/register`) est implémentée de bout en bout
(validation, règle d'unicité, hash argon2, repository Prisma) et couverte par la
suite de tests. Les autres cas d'usage d'auth (connexion, refresh, OTP) et le
domaine `loans` restent à construire tranche par tranche.
