# Architecture des tests

Ce document décrit l'organisation du dossier `tests/`, les conventions appliquées
et la façon dont la suite Jest/Supertest est exécutée.

## Objectif

La suite couvre :

- les **tests unitaires** (logique isolée, dépendances mockées) ;
- les **tests d'intégration HTTP** (routes réelles via Supertest) ;
- les **tests d'intégration base de données** (repositories Prisma) ;
- les **middlewares** (validation, erreurs, 404).

## Arborescence

```text
tests/
├── setup.js                      # chargement .env.test + timeout global
├── fixtures/
│   └── users.fixture.js          # fabriques de données (email unique, payloads)
├── helpers/
│   ├── authToken.helper.js       # génération de tokens d'accès pour les tests
│   ├── db.helper.js              # nettoyage ciblé de la base
│   └── http.helper.js            # faux objet `res` Express
├── unit/                         # tests sans I/O réelles (dépendances mockées)
│   ├── builders/
│   ├── config/
│   ├── controllers/
│   ├── errors/
│   ├── helpers/
│   ├── middleware/
│   ├── rules/
│   ├── services/
│   ├── utils/
│   └── validators/
└── integration/                  # tests avec HTTP et/ou base réelle
    ├── auth.routes.test.js
    └── repositories/
        └── user.repository.test.js
```

## Rôle des dossiers

| Élément                     | Rôle                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `setup.js`                  | Charge `.env.test` s'il existe (sinon `.env`) et fixe le timeout Jest.                            |
| `fixtures/`                 | Construit des données de test réutilisables (`uniqueEmail`, `buildRegisterPayload`, `buildUser`). |
| `helpers/`                  | Utilitaires transverses : tokens JWT, faux `res`, nettoyage base.                                 |
| `unit/<couche>/`            | Un fichier par unité de `src/<couche>/`, dépendances mockées.                                     |
| `integration/`              | Tests HTTP de bout en bout (Supertest) sur l'app Express réelle.                                  |
| `integration/repositories/` | Tests des repositories contre une vraie base PostgreSQL.                                          |

## Conventions

### Nommage

- Un fichier `src/<couche>/<unité>.js` → `tests/unit/<couche>/<unité>.test.js`.
- Le nommage reprend celui de la couche cible ; `middlewares/` devient
  `unit/middleware/` (singulier) côté tests.
- Les tests d'intégration sont nommés `<routeur>.routes.test.js` et placés dans
  `integration/`.

### Structure d'un test

- Pattern **AAA** : commentaires `// Arrange`, `// Act`, `// Assert`.
- Descriptions comportementales en français :
  `it('refuse un email déjà utilisé (409)')`.
- Une assertion logique par test (ou un groupe cohérent via `toMatchObject`).

### Imports

- Depuis `tests/unit/<couche>/`, les modules source s'importent via
  `../../../src/<couche>` (barrels de préférence).
- Depuis `tests/unit/<couche>/`, fixtures et helpers :
  `../../fixtures/...`, `../../helpers/...`.
- Depuis `tests/integration/`, l'app s'importe via `../../src/app`
  (jamais `server.js`) et la base via `../../lib/prisma`.

### Mocks

- Tests unitaires : mocker au niveau des barrels, par exemple
  `jest.spyOn(repositories, 'findUserByEmail')`.
- `clearMocks` et `restoreMocks` sont activés dans `jest.config.js` : les spies
  sont nettoyés automatiquement entre les tests.
- Les tests d'intégration utilisent la **vraie base** : on ne mocke pas Prisma.

## Base de données et nettoyage

- Les tests d'intégration ciblent la base définie par `DATABASE_URL`
  (branche de dev/tests Neon dans ce projet).
- Nettoyage **ciblé** via `deleteUsers(ids)` : seules les lignes créées par le
  test sont supprimées, **jamais de `TRUNCATE` global**.
- `prisma.$disconnect()` est appelé en `afterAll` pour libérer les handles.
- `npm test` s'exécute avec `--runInBand` pour éviter les collisions sur la base
  partagée.

## Variables d'environnement

- `NODE_ENV=test` est imposé par `cross-env` dans les scripts.
- `tests/setup.js` charge `.env.test` **s'il existe**, sans écraser les variables
  déjà définies ; sinon la configuration retombe sur `.env`.
- `.env.test` est **gitignoré** (il contient les accès base). Le modèle est
  `.env.test.example`.
- Configuration validée par Joi au démarrage : `DATABASE_URL`,
  `JWT_ACCESS_SECRET` et `JWT_REFRESH_SECRET` (≥ 32 caractères) sont requis.

## Commandes

| Commande                | Description                              |
| ----------------------- | ---------------------------------------- |
| `npm test`              | Suite complète (`--runInBand`).          |
| `npm run test:watch`    | Relance à la modification.               |
| `npm run test:coverage` | Suite + rapport de couverture.           |
| `npm run test:ci`       | Mode CI (`--ci --coverage --runInBand`). |

## Couverture

- Configuration dans `jest.config.js`.
- Exclus du calcul : `src/**/index.js` (barrels), `src/**/*.routes.js` et
  `src/config/**`.
- Seuil global : **70 %** sur statements, branches, fonctions et lignes.
- Rapport HTML : `coverage/lcov-report/index.html` (généré par
  `npm run test:coverage`).

## Ajouter un test

1. Identifier l'unité cible dans `src/` (service, middleware, util, routeur…).
2. Créer le fichier miroir dans `tests/unit/<couche>/` ou `tests/integration/`.
3. Réutiliser `fixtures/` et `helpers/` plutôt que dupliquer des données.
4. Mocker les dépendances au niveau du barrel pour un test unitaire.
5. Pour l'intégration : importer `app`, utiliser Supertest, nettoyer la base avec
   `deleteUsers` et fermer Prisma.
6. Lancer `npm test`, puis `npm run test:coverage` pour vérifier le seuil.

## Limites actuelles

Ces tests ne sont pas présents car les fonctionnalités correspondantes n'existent
pas encore dans le projet (ne pas inventer de routes) :

- middleware d'authentification et routes protégées (401) ;
- `change-password` et invalidation de token ;
- `/api/health` (JSON) et `/api/users` ;
- masquage des erreurs techniques en production (comportement non implémenté) ;
- workflow CI (optionnel, absent du dépôt).
