# Architecture des tests

Ce document décrit l'organisation du dossier `tests/`, les conventions appliquées
et la façon dont les projets Jest sont exécutés.

- Guide générique : [Intégrer Jest dans un projet Node.js](../docs/testing/guide-integration-jest.md)
- Implémentation dans le projet : [Intégration de Jest dans layered-backend-architecture](../docs/testing/implementation-jest-layered-backend.md)

## Objectif

La suite couvre deux niveaux distincts :

- les **tests unitaires** : logique isolée, dépendances mockées, sans base de
  données ni accès réseau ;
- les **tests d'intégration** : routes HTTP réelles via Supertest et repositories
  Prisma contre une base PostgreSQL.

Les tests unitaires et d'intégration ont leurs propres projets Jest, leurs propres
scripts et leur propre configuration d'environnement.

## Arborescence

```text
tests/
├── setup.unit.js                 # environnement factice des tests unitaires
├── setup.integration.js          # chargement .env.test + contrôle DATABASE_URL
├── fakes/
│   └── fake.provider.js          # provider email de test qui capture les envois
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
│   ├── integrations/
│   │   ├── mailer.test.js
│   │   ├── templates.test.js
│   │   └── providers/
│   │       ├── brevo.provider.test.js
│   │       ├── index.test.js
│   │       └── smtp.provider.test.js
│   ├── middleware/
│   ├── rules/
│   ├── services/
│   │   └── notifications/
│   │       └── auth.notifier.test.js
│   ├── utils/
│   └── validators/
└── integration/                  # tests HTTP et/ou base réelle
    ├── app.routes.test.js        # GET / et 404, sans base
    ├── auth.routes.test.js       # inscription, OTP et email avec Prisma
    └── repositories/
        └── user.repository.test.js
```

## Rôle des dossiers et fichiers

| Élément                           | Rôle                                                                                      |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| `setup.unit.js`                   | Injecte un environnement factice minimal avant les imports ; ne charge pas `.env.test`.   |
| `setup.integration.js`            | Charge `.env.test` s'il existe (sinon `.env`), vérifie `DATABASE_URL` et fixe le timeout. |
| `fakes/`                          | Doubles de test, dont le provider email `fake` qui mémorise les messages dans `sent`.     |
| `fixtures/`                       | Construit des données réutilisables (`uniqueEmail`, `buildRegisterPayload`, `buildUser`). |
| `helpers/`                        | Utilitaires transverses : tokens JWT, faux `res`, nettoyage base.                         |
| `unit/<couche>/`                  | Un fichier par unité de `src/<couche>/`, dépendances mockées.                             |
| `integration/app.routes.test.js`  | Tests HTTP sur l'assemblage Express sans écriture en base.                                |
| `integration/auth.routes.test.js` | Tests HTTP de bout en bout de l'inscription sur l'app réelle et Prisma.                   |
| `integration/repositories/`       | Tests des repositories contre une vraie base PostgreSQL.                                  |

## Projets Jest

| Fichier                      | Rôle                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| `jest.config.base.js`        | Options partagées : environnement Node, `clearMocks`, `restoreMocks`, timeout, verbose. |
| `jest.config.unit.js`        | Projet `unit` : `roots: tests/unit`, setup `tests/setup.unit.js`.                       |
| `jest.config.integration.js` | Projet `integration` : `roots: tests/integration`, setup `tests/setup.integration.js`.  |
| `jest.config.js`             | Configuration racine : déclare les deux projets, la couverture et le seuil global 70 %. |

`jest.config.js` ne contient pas de logique de test propre : il agrège les projets
`unit` et `integration`.

## Commandes

| Commande                   | Description                                             |
| -------------------------- | ------------------------------------------------------- |
| `npm test`                 | Suite complète `unit` + `integration` (`--runInBand`).  |
| `npm run test:unit`        | Tests unitaires uniquement, sans base ni `.env.test`.   |
| `npm run test:unit:watch`  | Tests unitaires en mode watch.                          |
| `npm run test:integration` | Tests d'intégration HTTP et base (`--runInBand`).       |
| `npm run test:watch`       | Suite complète en mode watch.                           |
| `npm run test:coverage`    | Suite complète + rapport de couverture (`--runInBand`). |
| `npm run test:ci`          | Mode CI (`--ci --coverage --runInBand`).                |

## Conventions

### Nommage

- Un fichier `src/<couche>/<unité>.js` → `tests/unit/<couche>/<unité>.test.js`.
- Le nommage reprend celui de la couche cible ; `middlewares/` devient
  `unit/middleware/` (singulier) côté tests.
- Les tests d'intégration HTTP sont nommés `<routeur>.routes.test.js` (ou
  `<app>.routes.test.js` pour les routes applicatives) et placés dans
  `integration/`.
- Les tests de repositories sont nommés `<entité>.repository.test.js` et placés
  dans `integration/repositories/`.

### Structure d'un test

- Pattern **AAA** : commentaires `// Arrange`, `// Act`, `// Assert`.
- Descriptions comportementales en français :
  `it('refuse un email déjà utilisé (409)')`.
- Une assertion logique par test (ou un groupe cohérent via `toMatchObject`).

### Imports

- Depuis `tests/unit/<couche>/`, les modules source s'importent via les barrels :
  `../../../src/<couche>`.
- Depuis `tests/unit/<couche>/`, fixtures et helpers :
  `../../fixtures/...`, `../../helpers/...`, `../../fakes/...`.
- Depuis `tests/integration/`, l'app s'importe via `../../src/app`
  (jamais `server.js`) et la base via `../../lib/prisma`.

### Mocks

- Tests unitaires : mocker au niveau des barrels, par exemple
  `jest.spyOn(repositories, 'findUserByEmail')`.
- `clearMocks` et `restoreMocks` sont activés dans `jest.config.base.js` : les
  spies sont nettoyés automatiquement entre les tests.
- Le provider email `fake` est enregistré uniquement quand `NODE_ENV=test` ;
  `fakeProvider.reset()` est appelé avant chaque test d'intégration concerné.
- Les tests d'intégration utilisent la **vraie base** : on ne mocke pas Prisma.
  Seule exception ciblée : un test d'erreur HTTP peut espionner un repository pour
  simuler une panne applicative sans écriture réelle.

## Environnement

### Tests unitaires

`tests/setup.unit.js` injecte des valeurs factices avant le chargement des modules :

- `NODE_ENV=test`, `DATABASE_URL` factice, secrets JWT factices de 32 caractères ;
- variables OTP par défaut ;
- `EMAIL_PROVIDER=fake`, `EMAIL_FROM=test@example.com`, etc.

Aucun fichier `.env.test` n'est requis, aucune requête Prisma n'est émise et aucun
email réel n'est envoyé. Les tests de `config/env.test.js` suppriment et redéfinissent
eux-mêmes les variables concernées.

### Tests d'intégration

- `setup.integration.js` charge `.env.test` s'il existe, sans écraser les variables
  déjà définies ; sinon il retombe sur `.env`.
- `.env.test` est **gitignoré** (il contient les accès base). Le modèle est
  `.env.test.example`.
- `DATABASE_URL` est requis : le setup échoue avec un message explicite s'il manque.
- `EMAIL_PROVIDER=fake` dans `.env.test.example` évite tout envoi réel.
- `NODE_ENV=test` est imposé par `cross-env` dans les scripts npm.
- Configuration validée par Joi au démarrage : `DATABASE_URL`,
  `JWT_ACCESS_SECRET` et `JWT_REFRESH_SECRET` (≥ 32 caractères) sont requis, ainsi
  que la configuration `EMAIL_*`.

## Base de données et nettoyage

- Les tests d'intégration ciblent la base définie par `DATABASE_URL`
  (branche de dev/tests Neon dans ce projet).
- Nettoyage **ciblé** via `deleteUsers(ids)` : seules les lignes créées par le
  test sont supprimées, **jamais de `TRUNCATE` global**. Les `OtpCode` associés
  sont supprimés en cascade.
- `prisma.$disconnect()` est appelé en `afterAll` pour libérer les handles.
- `npm test`, `test:integration`, `test:coverage` et `test:ci` s'exécutent avec
  `--runInBand` pour éviter les collisions sur la base partagée.

## Couverture

- Configuration dans `jest.config.js` (options globales des projets).
- Exclus du calcul : `src/**/index.js` (barrels), `src/**/*.routes.js` et
  `src/config/**`.
- Seuil global : **70 %** sur statements, branches, fonctions et lignes.
- Rapport HTML : `coverage/lcov-report/index.html` (généré par
  `npm run test:coverage`).

## Ajouter un test

1. Identifier l'unité cible dans `src/` (service, middleware, util, routeur…).
2. Créer le fichier miroir dans `tests/unit/<couche>/` ou `tests/integration/`.
3. Réutiliser `fixtures/`, `helpers/` et `fakes/` plutôt que dupliquer des données.
4. Pour un test unitaire : mocker les dépendances au niveau du barrel, ne pas
   contacter la base ni le réseau.
5. Pour un test d'intégration HTTP : importer `app`, utiliser Supertest, nettoyer
   la base avec `deleteUsers` et fermer Prisma.
6. Lancer `npm run test:unit` ou `npm run test:integration`, puis `npm test` et
   `npm run test:coverage`.

## Limites actuelles

Ces tests ne sont pas présents car les fonctionnalités correspondantes n'existent
pas encore dans le projet (ne pas inventer de routes) :

- middleware d'authentification et routes protégées (401) ;
- `change-password` et invalidation de token ;
- `/api/health` (JSON) et `/api/users` ;
- endpoint de vérification du code email ;
- masquage des erreurs techniques en production (comportement non implémenté) ;
- workflow CI (optionnel, absent du dépôt).
