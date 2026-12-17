# Intégration de Jest dans layered-backend-architecture

[← Guide générique](guide-integration-jest.md) · [Retour au README](../../README.md) ·
[Documentation quotidienne des tests](../../tests/README.md)

Cette note décrit l'intégration **actuelle** de Jest dans layered-backend-architecture. Elle
complète le guide générique
[Intégrer Jest dans un projet Node.js](guide-integration-jest.md) et ne couvre pas les
conventions détaillées d'écriture des tests, présentées dans
[`tests/README.md`](../../tests/README.md).

## 1. Vue d'ensemble

La suite est scindée en deux projets Jest :

- **`unit`** : tests isolés, dépendances mockées, sans base de données ni réseau ;
- **`integration`** : tests HTTP avec Supertest et tests de repositories contre une base
  PostgreSQL réelle.

```text
Développeur / CI
    │
    ├── npm run test:unit ────────► projet unit (tests/setup.unit.js)
    ├── npm run test:integration ─► projet integration (tests/setup.integration.js)
    └── npm test ─────────────────► projets unit + integration (--runInBand)
```

`npm test` reste la commande de référence pour valider une branche avant commit.

## 2. Outils installés

| Outil       | Déclaration dans `package.json` | Rôle                                      |
| ----------- | ------------------------------- | ----------------------------------------- |
| `jest`      | `^30.5.2`                       | Exécution, assertions, mocks, couverture  |
| `supertest` | `^7.1.0`                        | Requêtes HTTP sur l'app Express sans port |
| `cross-env` | `^10.1.0`                       | `NODE_ENV=test` portable (Windows inclus) |

Ces dépendances figurent dans `devDependencies`.

## 3. Fichiers et rôles

| Fichier                      | Rôle dans le projet                                                              |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `jest.config.base.js`        | Options communes : environnement Node, `clearMocks`, `restoreMocks`, timeout     |
| `jest.config.unit.js`        | Projet `unit` ciblant `tests/unit` et `tests/setup.unit.js`                      |
| `jest.config.integration.js` | Projet `integration` ciblant `tests/integration` et `tests/setup.integration.js` |
| `jest.config.js`             | Configuration racine : projets, couverture, seuils globaux                       |
| `tests/setup.unit.js`        | Environnement factice des tests unitaires                                        |
| `tests/setup.integration.js` | Chargement de `.env.test` et vérification de `DATABASE_URL`                      |
| `tests/README.md`            | Conventions, arborescence et mode opératoire quotidien                           |

### 3.1 Configuration racine

`jest.config.js` déclare les deux projets et porte les options de couverture :

```js
module.exports = {
  projects: ['<rootDir>/jest.config.unit.js', '<rootDir>/jest.config.integration.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/**/index.js', '!src/**/*.routes.js', '!src/config/**'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
```

### 3.2 Projet unitaire

`jest.config.unit.js` étend `jest.config.base.js` avec :

- `displayName: 'unit'` ;
- `roots: ['<rootDir>/tests/unit']` ;
- `setupFilesAfterEnv: ['<rootDir>/tests/setup.unit.js']`.

### 3.3 Projet d'intégration

`jest.config.integration.js` étend `jest.config.base.js` avec :

- `displayName: 'integration'` ;
- `roots: ['<rootDir>/tests/integration']` ;
- `setupFilesAfterEnv: ['<rootDir>/tests/setup.integration.js']`.

## 4. Scripts npm

```json
{
  "scripts": {
    "test": "cross-env NODE_ENV=test jest --runInBand",
    "test:unit": "cross-env NODE_ENV=test jest --selectProjects unit",
    "test:unit:watch": "cross-env NODE_ENV=test jest --selectProjects unit --watch",
    "test:integration": "cross-env NODE_ENV=test jest --selectProjects integration --runInBand",
    "test:watch": "cross-env NODE_ENV=test jest --watch",
    "test:coverage": "cross-env NODE_ENV=test jest --coverage --runInBand",
    "test:ci": "cross-env NODE_ENV=test jest --ci --coverage --runInBand"
  }
}
```

| Commande                   | Effet                                                 |
| -------------------------- | ----------------------------------------------------- |
| `npm test`                 | Suite complète `unit` + `integration` (`--runInBand`) |
| `npm run test:unit`        | Unitaires seuls, sans base ni `.env.test`             |
| `npm run test:unit:watch`  | Unitaires en mode watch                               |
| `npm run test:integration` | Intégration HTTP et base, exécution séquentielle      |
| `npm run test:watch`       | Suite complète en mode watch                          |
| `npm run test:coverage`    | Suite complète + couverture                           |
| `npm run test:ci`          | Mode CI non interactif + couverture                   |

## 5. Arborescence et inventaire

```text
tests/
├── setup.unit.js
├── setup.integration.js
├── fakes/
│   └── fake.provider.js
├── fixtures/
│   └── users.fixture.js
├── helpers/
│   ├── authToken.helper.js
│   ├── db.helper.js
│   └── http.helper.js
├── unit/
│   ├── builders/
│   ├── config/
│   ├── controllers/
│   ├── errors/
│   ├── helpers/
│   ├── integrations/
│   ├── middleware/
│   ├── rules/
│   ├── services/
│   ├── utils/
│   └── validators/
└── integration/
    ├── app.routes.test.js
    ├── auth.routes.test.js
    └── repositories/
        └── user.repository.test.js
```

Inventaire à la dernière vérification (17 décembre 2026) :

- **24 suites unitaires**, 82 tests ;
- **3 suites d'intégration**, 10 tests ;
- **27 suites et 92 tests au total**.

## 6. Environnement des tests

### 6.1 Unitaires

`tests/setup.unit.js` injecte avant les imports :

- `NODE_ENV=test` ;
- une `DATABASE_URL` factice ;
- des secrets JWT factices de 32 caractères ;
- les valeurs OTP par défaut ;
- `EMAIL_PROVIDER=fake` et `EMAIL_FROM=test@example.com`.

Aucun fichier `.env.test` n'est nécessaire et aucune requête base/réseau n'est émise. Les
tests de `tests/unit/config/env.test.js` sauvegardent, suppriment puis restaurent eux-mêmes
les variables qu'ils manipulent.

### 6.2 Intégration

`tests/setup.integration.js` :

- charge `.env.test` s'il existe, sans écraser les variables déjà définies ;
- retombe sur `.env` sinon ;
- échoue explicitement si `DATABASE_URL` manque ;
- fixe le timeout Jest à 30 secondes.

Le fichier `.env.test` est gitignoré ; `.env.test.example` sert de modèle et configure
`EMAIL_PROVIDER=fake` pour éviter tout envoi réel.

### 6.3 Base de données

- Les tests d'intégration ciblent la base définie par `DATABASE_URL` (branche Neon de
  dev/tests dans ce projet).
- Le nettoyage est ciblé via `deleteUsers(ids)` ; les `OtpCode` liés sont supprimés en
  cascade.
- `prisma.$disconnect()` est appelé en `afterAll`.
- `npm test`, `test:integration`, `test:coverage` et `test:ci` utilisent `--runInBand`
  pour éviter les collisions sur la base partagée.

## 7. Fake provider email

`tests/fakes/fake.provider.js` remplace le provider email en test :

- il expose `sent` pour inspecter les messages ;
- il expose `reset()` pour vider la mémoire entre les tests ;
- il est enregistré par le registre des providers uniquement quand `NODE_ENV=test`.

Les tests d'intégration vérifient ainsi le destinataire, le sujet, le code à 6 chiffres et
son hash argon2 sans contacter de serveur SMTP ou Brevo.

## 8. Mocks et conventions

- Les tests unitaires espionnent ou mockent au niveau des barrels de couche
  (`jest.spyOn(repositories, ...)`, `jest.spyOn(helpers, ...)`).
- `clearMocks` et `restoreMocks` sont activés dans `jest.config.base.js`.
- Les tests suivent le pattern **AAA** (`// Arrange`, `// Act`, `// Assert`) avec des
  descriptions en français.
- Les tests d'intégration HTTP importent `src/app` (jamais `server.js`).
- Un test d'erreur `500` peut espionner un repository pour simuler une panne sans écriture
  réelle.
- Les tests de routes sans base (`GET /`, `404`) sont isolés dans
  `tests/integration/app.routes.test.js`.

## 9. Couverture

- Configuration dans `jest.config.js`.
- Exclus : `src/**/index.js`, `src/**/*.routes.js`, `src/config/**`.
- Seuil global : **70 %** sur statements, branches, fonctions et lignes.
- Dernière exécution de `npm run test:coverage` : seuil respecté (environ 99 % des
  statements).
- Rapport HTML : `coverage/lcov-report/index.html`.

## 10. Limites et points d'attention

| Point                          | État actuel                                                       |
| ------------------------------ | ----------------------------------------------------------------- |
| CI                             | Aucun workflow CI configuré ; `test:ci` est prêt à être branché   |
| Base d'intégration             | Base Neon partagée, nettoyage ciblé obligatoire                   |
| Parallélisme                   | `--runInBand` pour les suites complètes et d'intégration          |
| Tests unitaires                | Exécutables sans `.env.test`, mais initialisent la config via Joi |
| Endpoint de vérification email | Non implémenté, donc non testé et non documenté                   |
| Connexion / session JWT        | Non implémentées, donc non testées                                |

## 11. Checklist de maintenance

1. `npm run format:check` et `npm test` passent avant commit.
2. `npm run test:unit` passe sans `.env.test` ni base accessible.
3. `npm run test:integration` échoue clairement si `.env.test` / `DATABASE_URL` manque.
4. Les nouveaux tests sont placés dans le bon projet (`tests/unit` ou `tests/integration`).
5. Les fixtures/helpers/fakes sont réutilisés plutôt que dupliqués.
6. Les tests d'intégration nettoient leurs données et ferment Prisma.
7. La couverture reste au-dessus des seuils.
8. `jest.config.*`, les scripts et `tests/README.md` restent cohérents.
