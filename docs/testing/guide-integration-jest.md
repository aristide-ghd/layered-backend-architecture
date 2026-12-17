# Intégrer Jest dans un projet Node.js

Ce guide explique comment intégrer **Jest** dans un projet Node.js de manière durable :
architecture des tests, configuration, séparation des suites unitaires et d'intégration,
environnements de test, scripts npm, couverture, CI et conventions d'écriture.

Il est indépendant du framework, du domaine métier et de la base de données. Les exemples
utilisent JavaScript/CommonJS et Node.js ≥ 22, mais les principes s'appliquent à TypeScript,
aux modules ESM, à Express, Fastify, NestJS ou à une simple bibliothèque.

## 1. Objectif

Jest est un **framework de test** : il exécute les tests, fournit les assertions, les mocks
et la mesure de couverture. Il ne remplace ni un linter, ni un vérificateur de types.

Une intégration réussie doit garantir que :

- les tests unitaires s'exécutent vite, sans base de données ni réseau ;
- les tests d'intégration vérifient le comportement réel des briques assemblées ;
- chaque niveau de test a une responsabilité claire et des commandes dédiées ;
- les tests ne dépendent ni de l'ordre d'exécution ni d'un état partagé ;
- les secrets et la base de production ne sont jamais utilisés ;
- la couverture est mesurée et vérifiée en CI ;
- un nouveau développeur sait où placer un test et comment le lancer.

## 2. Ce que Jest fait et ne fait pas

| Jest fait                                              | Jest ne fait pas                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------ |
| Exécuter les tests et rapporter les échecs             | Détecter les erreurs de style ou de logique                        |
| Fournir `describe`, `it`, `expect`, `beforeEach`, etc. | Remplacer un linter (ESLint) ou un vérificateur de types           |
| Fournir des mocks, spies et fake timers                | Simuler un serveur HTTP ou une base de données à lui seul          |
| Mesurer la couverture de code                          | Garantir que les tests sont pertinents                             |
| Isoler les fichiers de test dans des workers           | Isoler automatiquement une base de données partagée entre fichiers |
| Servir de runner en watch ou en CI                     | Remplacer une stratégie de test réfléchie                          |

> Règle : Jest exécute et mesure ; la pertinence des tests et l'isolation des ressources
> restent la responsabilité du projet.

## 3. Architecture recommandée

```text
projet/
├── jest.config.js              # configuration racine (projets, couverture)
├── jest.config.base.js         # options partagées (facultatif)
├── jest.config.unit.js         # projet unitaire
├── jest.config.integration.js  # projet d'intégration
├── package.json                # scripts, dépendances, configuration éventuelle
└── tests/
    ├── setup.unit.js           # environnement factice des unitaires
    ├── setup.integration.js    # chargement de la configuration d'intégration
    ├── fixtures/               # fabriques de données réutilisables
    ├── helpers/                # utilitaires transverses (DB, HTTP, tokens…)
    ├── fakes/                  # doubles de test contrôlables (providers, services…)
    ├── unit/                   # tests isolés, miroir de src/
    └── integration/            # tests HTTP, DB et assemblages réels
```

### Rôle de chaque élément

| Élément                      | Rôle unique                                                              |
| ---------------------------- | ------------------------------------------------------------------------ |
| `jest.config.base.js`        | Définir les options communes à tous les projets Jest                     |
| `jest.config.unit.js`        | Cibler `tests/unit`, charger le setup unitaire                           |
| `jest.config.integration.js` | Cibler `tests/integration`, charger le setup d'intégration               |
| `jest.config.js`             | Déclarer les projets et les options globales (couverture, seuils)        |
| `tests/setup.unit.js`        | Fournir un environnement minimal sans dépendance externe                 |
| `tests/setup.integration.js` | Charger la configuration de test réelle et vérifier les prérequis        |
| `tests/fixtures/`            | Construire des données valides et uniques                                |
| `tests/helpers/`             | Centraliser les opérations répétitives de test                           |
| `tests/fakes/`               | Remplacer un système externe par un double déterministe                  |
| `tests/unit/`                | Tester une unité isolée avec ses dépendances mockées                     |
| `tests/integration/`         | Tester plusieurs unités réelles et leurs frontières (HTTP, DB, fichiers) |

> Alternative légère : un petit projet peut démarrer avec un seul `jest.config.js`. Dès que
> les tests unitaires doivent tourner sans base ni réseau, la séparation en projets devient
> préférable.

## 4. Installer Jest

```bash
npm install --save-dev jest
```

Pour tester une API HTTP avec un serveur Express/Fastify sans ouvrir de port :

```bash
npm install --save-dev supertest
```

Pour imposer `NODE_ENV=test` de façon portable (Windows inclus) :

```bash
npm install --save-dev cross-env
```

Vérifier les versions installées :

```bash
npx jest --version
```

Jest reste dans `devDependencies` : il ne fait pas partie du code exécuté en production.

## 5. Configuration de base

Créer `jest.config.base.js` :

```js
/**
 * Options Jest partagées par tous les projets de test.
 */
module.exports = {
  testEnvironment: 'node',
  clearMocks: true,
  restoreMocks: true,
  testTimeout: 30000,
  verbose: true,
};
```

| Option               | Effet                                                             |
| -------------------- | ----------------------------------------------------------------- |
| `testEnvironment`    | `node` pour du backend ; `jsdom` pour du code navigateur          |
| `clearMocks`         | Efface les compteurs d'appels avant chaque test                   |
| `restoreMocks`       | Restaure les spies/mocks d'origine avant chaque test              |
| `testTimeout`        | Timeout par défaut d'un test (utile pour les tests d'intégration) |
| `verbose`            | Affiche le détail des tests exécutés                              |
| `roots`              | Dossier(s) dans lesquels Jest cherche les tests                   |
| `testMatch`          | Motifs des fichiers reconnus comme tests                          |
| `setupFilesAfterEnv` | Fichiers exécutés avant chaque fichier de test                    |

`clearMocks` et `restoreMocks` évitent qu'un spy laisse des traces entre deux tests. Ne pas
hésiter à activer aussi `resetMocks` si les implémentations mockées doivent être remises à
zéro.

## 6. Séparer unitaires et intégration avec les projets Jest

### 6.1 Projet unitaire

`jest.config.unit.js` :

```js
const baseConfig = require('./jest.config.base');

module.exports = {
  ...baseConfig,
  displayName: 'unit',
  roots: ['<rootDir>/tests/unit'],
  testMatch: ['**/*.test.js', '**/*.spec.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.unit.js'],
};
```

### 6.2 Projet d'intégration

`jest.config.integration.js` :

```js
const baseConfig = require('./jest.config.base');

module.exports = {
  ...baseConfig,
  displayName: 'integration',
  roots: ['<rootDir>/tests/integration'],
  testMatch: ['**/*.test.js', '**/*.spec.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.integration.js'],
};
```

### 6.3 Configuration racine

`jest.config.js` :

```js
module.exports = {
  projects: ['<rootDir>/jest.config.unit.js', '<rootDir>/jest.config.integration.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/**/index.js', '!**/*.routes.js'],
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

`displayName` préfixe les lignes de résultat (`unit`, `integration`) et facilite le
diagnostic. Les options de couverture restent au niveau racine pour s'appliquer à l'ensemble
des projets.

### 6.4 Choisir `projects` ou plusieurs commandes

- `projects` : une seule commande peut lancer tous les tests, `--selectProjects unit` cible
  un projet, et chaque projet garde ses propres `roots` et setup.
- Deux configurations indépendantes avec deux scripts `jest --config ...` fonctionnent
  aussi, mais imposent de maintenir deux fois les options communes.

## 7. Scripts npm

Dans `package.json` :

```json
{
  "scripts": {
    "test": "cross-env NODE_ENV=test jest --runInBand",
    "test:unit": "cross-env NODE_ENV=test jest --selectProjects unit",
    "test:unit:watch": "cross-env NODE_ENV=test jest --selectProjects unit --watch",
    "test:integration": "cross-env NODE_ENV=test jest --selectProjects integration --runInBand",
    "test:coverage": "cross-env NODE_ENV=test jest --coverage --runInBand",
    "test:ci": "cross-env NODE_ENV=test jest --ci --coverage --runInBand"
  }
}
```

| Commande                   | Usage                                                              |
| -------------------------- | ------------------------------------------------------------------ |
| `npm test`                 | Suite complète (unitaires + intégration) pour valider avant commit |
| `npm run test:unit`        | Boucle de développement rapide, sans base ni réseau                |
| `npm run test:unit:watch`  | Relance les unitaires à chaque modification                        |
| `npm run test:integration` | Vérifie les frontières réelles (HTTP, DB, fichiers)                |
| `npm run test:coverage`    | Génère le rapport de couverture et applique les seuils             |
| `npm run test:ci`          | Mode CI non interactif, avec couverture                            |

`--runInBand` exécute les fichiers séquentiellement dans un seul processus. Il est
recommandé dès que les tests partagent une base ou un état externe. `--ci` désactive les
mises à jour de snapshots et adopte un comportement adapté aux pipelines.

## 8. Environnement des tests

### 8.1 Tests unitaires

Le setup unitaire injecte un environnement factice avant le chargement du code applicatif :

```js
// tests/setup.unit.js
Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/unit_tests',
  JWT_ACCESS_SECRET: 'u'.repeat(32),
  JWT_REFRESH_SECRET: 'r'.repeat(32),
  EMAIL_PROVIDER: 'fake',
  EMAIL_FROM: 'test@example.com',
});

jest.setTimeout(30000);
```

Principes :

- aucun fichier `.env.test` n'est requis ;
- aucune connexion réseau ou base de données n'est ouverte ;
- les secrets sont factices et ne ressemblent pas à de vrais secrets ;
- si le code charge `.env` via `dotenv`, les variables déjà définies priment (comportement
  par défaut de `dotenv`) ;
- les tests qui vérifient la validation de configuration doivent sauvegarder, modifier puis
  restaurer eux-mêmes `process.env` et réinitialiser les modules (`jest.resetModules()`).

### 8.2 Tests d'intégration

```js
// tests/setup.integration.js
const fs = require('fs');
const path = require('path');

const envTestPath = path.resolve(process.cwd(), '.env.test');
if (fs.existsSync(envTestPath)) {
  require('dotenv').config({ path: envTestPath });
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL est requis pour les tests d'intégration.");
}

jest.setTimeout(30000);
```

Principes :

- versionner un modèle `.env.test.example`, jamais le fichier `.env.test` réel ;
- ne pas écraser les variables déjà fournies par la CI ou le shell ;
- échouer tôt avec un message explicite si une variable obligatoire manque ;
- ne jamais pointer la suite d'intégration vers la base de production ;
- utiliser des identifiants ou une base dédiée aux tests.

## 9. Conventions d'écriture

### Nommage

- Un fichier source `src/<couche>/<unité>.js` → `tests/unit/<couche>/<unité>.test.js`.
- Un test de route `src/routes/users.routes.js` → `tests/integration/users.routes.test.js`.
- Un test de repository `src/repositories/user.repository.js` →
  `tests/integration/repositories/user.repository.test.js`.
- Les noms de tests décrivent le comportement :
  `it('refuse un email déjà utilisé (409)')`, pas `it('test register')`.

### Structure AAA

```js
it('calcule le total avec une remise', () => {
  // Arrange
  const panier = buildPanier({ montant: 100 });

  // Act
  const total = calculerTotal(panier, { remise: 10 });

  // Assert
  expect(total).toBe(90);
});
```

- **Arrange** : préparer les données et les mocks.
- **Act** : exécuter l'action testée, idéalement une seule fois.
- **Assert** : vérifier le résultat observable.

### Fixtures, helpers et fakes

- Les **fixtures** construisent des objets valides avec des valeurs uniques (email, ids).
- Les **helpers** centralisent le nettoyage et les opérations répétitives.
- Les **fakes** remplacent un système externe par une implémentation en mémoire
  contrôlable (`sent`, `reset()`), plutôt que de multiplier les mocks fragiles.

Un test doit rester lisible sans connaître les détails de ses voisins.

## 10. Mocker aux bonnes frontières

- Mocker au niveau de la dépendance appelée, idéalement via un point d'entrée stable
  (barrel, module exporté, service injecté).
- Ne pas mocker ce que l'on cherche à vérifier : un test de repository n'a pas besoin de
  mocker le client de base lorsqu'il est classé en intégration.
- `jest.spyOn(objet, 'methode')` remplace une méthode existante et permet d'assertir les
  appels ; `jest.mock('../module')` remplace un module entier.
- Toujours restaurer les mocks (`restoreMocks`, `afterEach(() => jest.restoreAllMocks())`).
- Utiliser `jest.useFakeTimers()` pour les dates/heures et `jest.useRealTimers()` en
  `afterEach`.
- Éviter de mocker une bibliothèque interne au point de rendre le test couples à son
  implémentation : préférer un fake ou tester à un niveau plus haut.

## 11. Tests d'intégration HTTP et base de données

### 11.1 Routes HTTP avec Supertest

Importer l'application assemblée (`app`) sans appeler `listen()` :

```js
const request = require('supertest');
const app = require('../../src/app');

it('renvoie 404 sur une route inconnue', async () => {
  // Act
  const res = await request(app).get('/api/v1/inconnue');

  // Assert
  expect(res.status).toBe(404);
});
```

Supertest démarre un serveur éphémère en mémoire et évite les conflits de ports.

### 11.2 Base de données réelle

- Nettoyer uniquement les données créées par le test (par id), jamais toute la base.
- Exploiter les suppressions en cascade pour les tables liées.
- Appeler `disconnect()` sur le client de base en `afterAll`.
- Utiliser `--runInBand` lorsque plusieurs fichiers partagent la même base.
- Pour un isolement fort, préférer une base éphémère par run (conteneur/testcontainers) ou
  une transaction annulée après chaque test.

### 11.3 Tester les échecs

Un test d'intégration doit couvrir au moins un cas d'erreur lorsque le contrat en prévoit
un : validation `400`, conflit `409`, dépendance en panne `500`, etc. Les tests qui simulent
une panne peuvent espionner une frontière (repository, provider) sans écrire réellement en
base.

## 12. Couverture

```js
collectCoverageFrom: ['src/**/*.js', '!src/**/index.js', '!src/config/**'];
```

- Exclure seulement ce qui n'a pas de sens à mesurer (barrels, configuration déclarative,
  fichiers générés).
- Ne pas exclure un fichier simplement parce qu'il est difficile à tester.
- Définir un seuil global réaliste, puis l'augmenter progressivement.
- Un pourcentage élevé ne garantit pas la qualité : couvrir les branches et les cas
  d'erreur utiles plutôt que d'écrire des tests sans assertion.
- Le rapport HTML (`coverage/lcov-report/index.html`) aide à repérer les lignes non
  couvertes.

## 13. Intégrer les tests en CI

Exemple générique avec GitHub Actions :

```yaml
name: tests

on:
  push:
    branches: [main, develop]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: user
          POSTGRES_PASSWORD: password
          POSTGRES_DB: tests
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U user -d tests"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 5
    env:
      DATABASE_URL: postgresql://user:password@localhost:5432/tests
      JWT_ACCESS_SECRET: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
      JWT_REFRESH_SECRET: bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run db:migrate:test
      - run: npm run test:ci
```

Principes :

- installer les dépendances avec `npm ci` ;
- fournir la configuration via les variables d'environnement du runner, jamais via un
  fichier `.env.test` commité ;
- exécuter les migrations sur la base de test avant les tests d'intégration (adapter la
  commande à l'outil de migration du projet) ;
- lancer `test:ci` (mode non interactif, couverture incluse) ;
- en option, lancer séparément `test:unit` pour un retour plus rapide.

## 14. Commandes utiles et débogage

| Besoin                              | Commande                                                    |
| ----------------------------------- | ----------------------------------------------------------- |
| Lancer un seul fichier              | `npx jest tests/unit/calcul.test.js`                        |
| Filtrer par nom de test             | `npx jest -t "refuse un email déjà utilisé"`                |
| Ne lancer qu'un projet              | `npx jest --selectProjects unit`                            |
| Forcer l'exécution séquentielle     | `npx jest --runInBand`                                      |
| Détecter les handles ouverts        | `npx jest --detectOpenHandles`                              |
| Vider le cache Jest                 | `npx jest --clearCache`                                     |
| Afficher la couverture d'un fichier | `npx jest --coverage --collectCoverageFrom='src/calcul.js'` |

### Tests instables (flaky)

1. Identifier le test avec `--runInBand` puis `-t`.
2. Vérifier les dépendances à l'horloge (`Date.now`, fake timers).
3. Vérifier l'ordre et l'état partagé entre tests (`beforeEach` incomplet).
4. Vérifier les accès réseau ou base non nettoyés.
5. Vérifier les attentes asynchrones manquantes (retour de promesse, `await`).
6. Vérifier les identifiants fixes réutilisés entre tests (préférer des valeurs uniques).

## 15. Anti-patterns

| Anti-pattern                                        | Problème                                         | Correction                                                 |
| --------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| Tests dépendants de l'ordre d'exécution             | Échecs aléatoires selon les fichiers             | Isoler l'état dans `beforeEach`, nettoyer dans `afterEach` |
| Base de production ou partagée sans précaution      | Corruption de données                            | Base dédiée, nettoyage ciblé, `--runInBand`                |
| `.env.test` avec secrets commité                    | Fuite de credentials                             | `.env.test.example` versionné, `.env.test` ignoré          |
| Tester les détails internes via des mocks excessifs | Tests fragiles au moindre refactor               | Tester le comportement observable, mocker aux frontières   |
| `expect(...).toBeTruthy()` comme seule assertion    | Ne vérifie pas le contrat                        | Asserter les valeurs et structures attendues               |
| Snapshots massifs non relus                         | Fige des erreurs sans intention                  | Snapshots ciblés, revus à chaque changement                |
| Appels réseau réels dans les tests unitaires        | Lenteur, dépendance externe, résultats instables | Fake provider ou mock réseau                               |
| `jest.useFakeTimers()` sans restauration            | Pollue les tests suivants                        | `jest.useRealTimers()` dans `afterEach`                    |
| Tests d'intégration sans test d'échec               | Contrat d'erreur non vérifié                     | Ajouter les cas `400`, `404`, `409`, `500` pertinents      |
| Couverture gonflée par des tests sans assertion     | Faux sentiment de sécurité                       | Une assertion comportementale par test                     |

## 16. Checklist d'intégration

1. Jest est installé en `devDependencies`.
2. Les configurations `base`, `unit`, `integration` et racine sont versionnées.
3. `npm run test:unit` passe sans `.env.test` ni accès base/réseau.
4. `npm run test:integration` charge sa configuration et échoue clairement si elle manque.
5. Les scripts `test`, `test:unit`, `test:integration`, `test:coverage` et `test:ci` existent.
6. Les fixtures, helpers et fakes évitent la duplication de données.
7. Les tests unitaires mockent aux frontières et restaurent les mocks.
8. Les tests d'intégration nettoient uniquement leurs données et ferment leurs connexions.
9. Les seuils de couverture sont configurés et pertinents.
10. La CI exécute les tests avec une configuration dédiée et des variables non secrètes.
11. Un développeur peut lancer les tests et comprendre un échec sans lire tout le code source.

## 17. Pour aller plus loin

- **Supertest** : tests HTTP sans port fixe.
- **testcontainers** : base de données éphémère et isolée par exécution.
- **ESLint** : qualité statique et conventions de code, complémentaire de Jest.
- **Prettier** : formatage du code et de la documentation.
- **Couverture différentielle** : vérifier que les nouveaux changements sont couverts.
- **Tests de charge** : outils dédiés (k6, autocannon), hors périmètre de Jest.

Jest n'est pas un outil isolé : il s'inscrit dans une chaîne de qualité où chaque outil a une
responsabilité distincte.
