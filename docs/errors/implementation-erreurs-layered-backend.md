# Implémentation de la gestion des erreurs dans layered-backend-architecture

[← Guide universel](guide-gestion-erreurs-centralisee.md) · [Index documentation](../README.md)

Cette note décrit l'implémentation **actuelle** de la gestion des erreurs dans ce projet. Elle est
destinée aux développeurs du dépôt et complète le guide générique
[Gestion centralisée des erreurs : architecture et bonnes pratiques](guide-gestion-erreurs-centralisee.md).

## 1. Principes appliqués

- Les couches métier **lèvent** une `AppError` ; elles ne construisent jamais de réponse HTTP.
- Les erreurs techniques (Prisma, JWT…) sont **normalisées** vers une `AppError`.
- Un seul middleware construit la réponse JSON finale : `errorHandler`.
- Les codes d'erreur sont **stables** et regroupés par domaine.
- La stack trace n'est exposée qu'en développement.

## 2. Arborescence réelle

```text
src/
├── constants/
│   └── httpStatus.constant.js        # Statuts HTTP nommés
├── errors/
│   ├── appError.error.js             # Classe AppError
│   ├── errorFactory.error.js         # Fabrique createError()
│   ├── codes/
│   │   ├── common.error.codes.js     # Codes transverses
│   │   ├── auth.error.codes.js       # Codes du domaine auth
│   │   └── index.js                  # Barrel des codes
│   ├── domains/
│   │   ├── common.errors.js          # Fabriques transverses
│   │   ├── auth.errors.js            # Fabriques du domaine auth
│   │   └── index.js                  # Barrel des fabriques
│   └── index.js                      # Point d'entrée unique
└── middlewares/
    ├── notFound.middleware.js        # Route inconnue → AppError 404
    ├── errorNormalizer.middleware.js # Erreur technique → AppError
    └── errorHandler.middleware.js    # AppError → réponse HTTP
```

## 3. Rôle des fichiers

| Fichier                                     | Rôle unique                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| `constants/httpStatus.constant.js`          | Exposer les statuts HTTP nommés (`BAD_REQUEST`, `NOT_FOUND`…).           |
| `errors/appError.error.js`                  | Classe de base `AppError` (`statusCode`, `errorCode`, `isOperational`).  |
| `errors/errorFactory.error.js`              | Fonction `createError()` qui instancie une `AppError`.                   |
| `errors/codes/common.error.codes.js`        | Codes transverses (`VALIDATION_ERROR`, `RESOURCE_NOT_FOUND`…).           |
| `errors/codes/auth.error.codes.js`          | Codes propres au domaine auth (`EMAIL_ALREADY_EXISTS`).                  |
| `errors/codes/index.js`                     | Barrel : agrège les codes de tous les domaines.                          |
| `errors/domains/common.errors.js`           | Fabriques transverses (`validationError()`, `resourceNotFoundError()`…). |
| `errors/domains/auth.errors.js`             | Fabriques du domaine auth (`emailAlreadyExistsError()`).                 |
| `errors/domains/index.js`                   | Barrel : agrège les fabriques de tous les domaines.                      |
| `errors/index.js`                           | Point d'entrée : `AppError`, `ERROR_CODES` et fabriques.                 |
| `middlewares/errorNormalizer.middleware.js` | Convertit Prisma/JWT en `AppError`. Ne répond jamais.                    |
| `middlewares/errorHandler.middleware.js`    | Produit la réponse JSON finale et journalise.                            |
| `middlewares/notFound.middleware.js`        | Transforme une route inconnue en `AppError` 404.                         |

> `createError()` n'est pas exporté par le barrel `src/errors/index.js` : il reste un détail
> interne utilisé par les fabriques de `src/errors/domains/`. Une couche métier importe une
> fabrique nommée, pas la factory brute.

## 4. Contrat `AppError`

```js
// src/errors/appError.error.js
class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

| Propriété       | Rôle                                                              |
| --------------- | ----------------------------------------------------------------- |
| `message`       | Message destiné au client.                                        |
| `statusCode`    | Statut HTTP à renvoyer (`400`, `401`, `404`…).                    |
| `errorCode`     | Code métier stable, utilisable par le frontend.                   |
| `isOperational` | `true` : erreur prévue, à ne pas journaliser comme incident.      |
| `stack`         | Trace technique, exposée uniquement en développement via `debug`. |

## 5. Codes d'erreur

Les codes sont exportés via `errors.ERROR_CODES`.

### Codes transverses

| Code                      | Fabrique associée              | HTTP  |
| ------------------------- | ------------------------------ | ----- |
| `SERVER_ERROR`            | `serverError()`                | `500` |
| `ROUTE_NOT_FOUND`         | `notFound` (middleware)        | `404` |
| `VALIDATION_ERROR`        | `validationError()`            | `400` |
| `INVALID_FORMAT`          | `invalidFormatError()`         | `400` |
| `RESOURCE_NOT_FOUND`      | `resourceNotFoundError()`      | `404` |
| `RESOURCE_ALREADY_EXISTS` | `resourceAlreadyExistsError()` | `409` |
| `UNAUTHORIZED`            | `unauthorizedError()`          | `401` |
| `FORBIDDEN`               | `forbiddenError()`             | `403` |

### Codes du domaine auth

| Code                   | Fabrique associée           | HTTP  |
| ---------------------- | --------------------------- | ----- |
| `EMAIL_ALREADY_EXISTS` | `emailAlreadyExistsError()` | `409` |

### Convention de nommage

| Élément              | Motif                      | Exemple                   |
| -------------------- | -------------------------- | ------------------------- |
| Fichier de codes     | `<domaine>.error.codes.js` | `auth.error.codes.js`     |
| Fichier de fabriques | `<domaine>.errors.js`      | `auth.errors.js`          |
| Code d'erreur        | `<DOMAINE>_<RAISON>`       | `EMAIL_ALREADY_EXISTS`    |
| Fabrique             | `<raison>Error`            | `emailAlreadyExistsError` |
| Statut HTTP          | `<NOM>`                    | `CONFLICT`                |

## 6. Fabriques disponibles

```js
const errors = require('../errors');

// Transverses
throw errors.validationError('Les données sont invalides.');
throw errors.resourceNotFoundError('Utilisateur introuvable.');
throw errors.resourceAlreadyExistsError('Cette ressource existe déjà.');
throw errors.unauthorizedError();
throw errors.forbiddenError();
throw errors.serverError();

// Domaine auth
throw errors.emailAlreadyExistsError();
```

Chaque fabrique accepte, dans cet ordre :

1. un message personnalisé (facultatif) ;
2. un code d'erreur personnalisé (facultatif).

Exemple :

```js
throw errors.validationError('Le champ "email" est invalide.', 'INVALID_FORMAT');
```

## 7. Normalisation des erreurs techniques

`normalizeError()` intercepte les erreurs qui ne sont pas déjà des `AppError` :

| Origine | Condition                       | Résultat                       | HTTP  |
| ------- | ------------------------------- | ------------------------------ | ----- |
| Prisma  | `P2002` (violation d'unicité)   | `resourceAlreadyExistsError()` | `409` |
| Prisma  | `P2025` (enregistrement absent) | `resourceNotFoundError()`      | `404` |
| Prisma  | `P2003` (référence invalide)    | `validationError()`            | `400` |
| JWT     | `JsonWebTokenError`             | `unauthorizedError()`          | `401` |
| JWT     | `TokenExpiredError`             | `unauthorizedError()`          | `401` |

Une erreur inconnue est laissée telle quelle ; `errorHandler` la traite alors comme une erreur
serveur (`500`).

## 8. Réponse HTTP centralisée

`errorHandler` est le **seul** endroit qui écrit une réponse d'erreur :

```json
{
  "success": false,
  "statusCode": 400,
  "message": "L'email est requis.",
  "data": null
}
```

En développement (`NODE_ENV=development`), une clé `debug` est ajoutée :

```json
{
  "debug": {
    "code": "VALIDATION_ERROR",
    "timestamp": "2026-12-14T12:00:00.000Z",
    "path": "/api/v1/auth/register",
    "stack": "..."
  }
}
```

Comportements complémentaires :

- si les en-têtes ont déjà été envoyés, `errorHandler` délègue à `next(err)` ;
- une erreur non opérationnelle est journalisée avec `console.error` en développement ;
- le statut par défaut est `500` et le message par défaut `Erreur serveur interne.`.

## 9. Route inconnue

Le middleware `notFound` est monté **après** toutes les routes et **avant** `errorHandler`. Il crée
une `AppError` `404` avec le code `ROUTE_NOT_FOUND`, puis la confie à `next` :

```js
next(errors.resourceNotFoundError('La ressource demandée est introuvable.', errors.ERROR_CODES.ROUTE_NOT_FOUND));
```

## 10. Ordre d'enregistrement dans Express

```js
// src/app.js
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);
```

L'ordre est important :

1. les routes ;
2. `notFound` pour les chemins non reconnus ;
3. `errorHandler` en dernier, seul gestionnaire d'erreurs.

## 11. Utilisation dans les couches

| Couche         | Ce qu'elle fait                                            | Ce qu'elle ne fait pas                              |
| -------------- | ---------------------------------------------------------- | --------------------------------------------------- |
| `rules/`       | Lève une erreur typée si la règle métier échoue.           | Construire une réponse HTTP.                        |
| `services/`    | Laisse remonter les erreurs des règles et repositories.    | Attraper puis formater une réponse.                 |
| `controllers/` | Appelle le service et laisse remonter l'erreur via `next`. | Écrire `res.status(...).json(...)` pour une erreur. |
| `middlewares/` | Normalise (`errorNormalizer`) ou répond (`errorHandler`).  | Créer des erreurs métier.                           |

## 12. Tests existants

| Fichier                                         | Couverture                                         |
| ----------------------------------------------- | -------------------------------------------------- |
| `tests/unit/errors/common.errors.test.js`       | Statuts, codes et messages par défaut.             |
| `tests/unit/middleware/errorHandler.test.js`    | Réponse JSON, `debug`, log, `headersSent`.         |
| `tests/unit/middleware/errorNormalizer.test.js` | Prisma `P2002`/`P2025`/`P2003`, JWT, cas inconnus. |
| `tests/unit/middleware/notFound.test.js`        | Code `ROUTE_NOT_FOUND` et statut `404`.            |

## 13. Ajouter un domaine d'erreur

1. Créer `src/errors/codes/<domaine>.error.codes.js` et exporter un objet de codes stables.

```js
exports.LOAN_ERROR_CODES = {
  LOAN_NOT_FOUND: 'LOAN_NOT_FOUND',
  BOOK_UNAVAILABLE: 'BOOK_UNAVAILABLE',
};
```

2. L'agréger dans `src/errors/codes/index.js`.

3. Créer `src/errors/domains/<domaine>.errors.js` avec les fabriques correspondantes.

```js
const { createError } = require('../errorFactory.error');
const ERROR_CODES = require('../codes');
const { HTTP_STATUS } = require('../../constants');

exports.loanNotFoundError = (message = 'Prêt introuvable.', errorCode = ERROR_CODES.LOAN_NOT_FOUND) =>
  createError(message, HTTP_STATUS.NOT_FOUND, errorCode);
```

4. L'agréger dans `src/errors/domains/index.js`.

5. Si l'erreur vient d'une contrainte technique, ajouter la traduction dans
   `errorNormalizer.middleware.js`.

6. Ajouter un test unitaire de la fabrique dans `tests/unit/errors/`.

7. Mettre à jour `docs/errors/reference-erreurs.md` avec les nouveaux codes exposés au client.

## 14. Checklist

- [ ] Toute erreur applicative est une `AppError` avec un `errorCode` stable.
- [ ] Les couches métier ne construisent aucune réponse HTTP.
- [ ] Les erreurs techniques Prisma/JWT sont couvertes par `normalizeError`.
- [ ] Le nouveau code est ajouté au barrel `codes/index.js`.
- [ ] La fabrique est ajoutée au barrel `domains/index.js`.
- [ ] `notFound` reste monté avant `errorHandler`.
- [ ] Les tests d'erreur passent.
- [ ] La référence client (`docs/errors/reference-erreurs.md`) est à jour.
