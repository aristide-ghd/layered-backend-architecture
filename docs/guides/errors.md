# Gestion centralisée des erreurs : architecture et bonnes pratiques

Ce guide explique comment concevoir une gestion centralisée des erreurs dans un backend
Node.js/Express. Il est indépendant du domaine métier et du type de base de données : les
principes restent les mêmes avec MongoDB, PostgreSQL, Prisma, TypeORM ou un autre ORM.

L'objectif est d'obtenir :

- un format de réponse unique pour toutes les erreurs ;
- une séparation claire entre erreurs métier et erreurs techniques ;
- un seul endroit qui décide du statut HTTP et du contenu renvoyé au client ;
- des codes d'erreur stables, utilisables par le frontend ;
- aucune fuite de stack trace, de requête SQL ou de détail interne en production ;
- des erreurs testables et faciles à faire évoluer.

## 1. Principes directeurs

Une gestion centralisée repose sur quatre idées :

1. **Le métier exprime des erreurs métier**, pas des réponses HTTP.
2. **Les erreurs techniques sont normalisées** vers un format commun.
3. **Un seul middleware construit la réponse HTTP**.
4. **Le client reçoit un contrat stable**, même si l'implémentation interne change.

| Responsabilité                     | Fichier                         | Ne doit jamais faire                     |
| ---------------------------------- | ------------------------------- | ---------------------------------------- |
| Représenter une erreur applicative | `appError.error.js`             | Construire une réponse HTTP              |
| Créer une erreur applicative       | `errorFactory.error.js`         | Connaître Express                        |
| Définir les codes stables          | `codes/*.codes.js`              | Contenir des messages destinés au client |
| Créer les erreurs par domaine      | `domains/*.error.js`            | Accéder à la base ou à `req`/`res`       |
| Normaliser les erreurs inconnues   | `errorNormalizer.middleware.js` | Envoyer la réponse                       |
| Construire la réponse HTTP         | `errorHandler.middleware.js`    | Créer des erreurs métier                 |
| Gérer les routes inconnues         | `notFound.middleware.js`        | Gérer les autres erreurs                 |

> Règle : un controller ne doit pas décider du format d'une erreur. Il doit seulement laisser
> remonter l'erreur vers le gestionnaire central.

## 2. Flux d'une erreur

```
Service / Controller / Middleware
    │
    │ throw userNotFoundError()
    ▼
next(error)
    │
    ▼
errorNormalizer
    │  erreur inconnue → erreur applicative normalisée
    ▼
errorHandler
    │
    ▼
Réponse HTTP JSON
```

Le flux doit rester le même pour toutes les erreurs : validation, authentification, ressource
introuvable, conflit, erreur base de données ou erreur inattendue.

## 3. Arborescence cible et rôle des fichiers

```
src/
├── constants/
│   └── httpStatus.constants.js          # Codes HTTP nommés
├── errors/
│   ├── appError.error.js                # Classe AppError
│   ├── errorFactory.error.js            # Factory createError()
│   ├── codes/
│   │   ├── user.codes.js                # Codes du domaine utilisateur
│   │   ├── resource.codes.js            # Codes génériques (404, 409...)
│   │   └── index.js                     # Barrel des codes
│   ├── domains/
│   │   ├── user.error.js                # Erreurs du domaine utilisateur
│   │   ├── validation.error.js          # Erreurs de validation
│   │   └── resource.error.js            # Erreurs de ressource
│   └── index.js                         # Barrel global des erreurs
└── middlewares/
    ├── notFound.middleware.js            # Route inconnue → erreur 404
    ├── errorNormalizer.middleware.js     # Erreur inconnue → AppError
    └── errorHandler.middleware.js        # AppError → réponse HTTP
```

### Rôle de chaque fichier

| Fichier                                         | Rôle unique                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| `src/constants/httpStatus.constants.js`         | Exposer les statuts HTTP nommés (`BAD_REQUEST`, `NOT_FOUND`...)           |
| `src/errors/appError.error.js`                  | Classe de base `AppError` avec `statusCode`, `errorCode`, `isOperational` |
| `src/errors/errorFactory.error.js`              | Fonction `createError()` qui instancie `AppError`                         |
| `src/errors/codes/user.codes.js`                | Constantes de codes du domaine utilisateur                                |
| `src/errors/codes/index.js`                     | Barrel de tous les codes                                                  |
| `src/errors/domains/user.error.js`              | Fonctions `userNotFoundError()`, `userAlreadyExistsError()`...            |
| `src/errors/index.js`                           | Barrel global : classe, factory, codes et domaines                        |
| `src/middlewares/errorNormalizer.middleware.js` | Convertir les erreurs techniques en `AppError`                            |
| `src/middlewares/errorHandler.middleware.js`    | Produire la réponse HTTP finale et journaliser                            |
| `src/middlewares/notFound.middleware.js`        | Transformer une route inconnue en erreur 404                              |

### Conventions de nommage

| Type                | Motif                    | Exemple             |
| ------------------- | ------------------------ | ------------------- |
| Fichier de codes    | `<domaine>.codes.js`     | `user.codes.js`     |
| Fichier de domaines | `<domaine>.error.js`     | `user.error.js`     |
| Code d'erreur       | `<DOMAINE>_<RAISON>`     | `USER_NOT_FOUND`    |
| Fonction de domaine | `<domaine><Raison>Error` | `userNotFoundError` |
| Statut HTTP         | `<NOM>`                  | `NOT_FOUND`         |

## 4. Le contrat `AppError`

Toutes les erreurs applicatives doivent partager la même forme.

```js
// src/errors/appError.error.js
class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { AppError };
```

| Propriété       | Rôle                                                          |
| --------------- | ------------------------------------------------------------- |
| `message`       | Message compréhensible par l'utilisateur ou le développeur    |
| `statusCode`    | Statut HTTP à renvoyer (`400`, `401`, `404`, `409`, `500`...) |
| `errorCode`     | Code stable et unique, destiné au frontend et aux logs        |
| `isOperational` | `true` pour une erreur attendue, `false` pour un bug          |

Une erreur **opérationnelle** est une erreur prévue : données invalides, ressource absente,
conflit, authentification refusée. Une erreur **non opérationnelle** est un bug ou une panne
inattendue : elle doit être journalisée et ne pas exposer ses détails au client.

## 5. Codes d'erreur et factories par domaine

Les codes doivent être des constantes, jamais des chaînes écrites à plusieurs endroits.

```js
// src/errors/codes/user.codes.js
exports.USER_NOT_FOUND = 'USER_NOT_FOUND';
exports.USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS';
exports.USER_INVALID_DATA = 'USER_INVALID_DATA';
```

La factory évite de répéter `new AppError(...)` :

```js
// src/errors/errorFactory.error.js
const { AppError } = require('./appError.error');

exports.createError = (message, statusCode, errorCode) => new AppError(message, statusCode, errorCode);
```

Chaque domaine expose ensuite des fonctions expressives :

```js
// src/errors/domains/user.error.js
const { createError } = require('../errorFactory.error');
const { HTTP_STATUS } = require('../../constants');
const ERROR_CODES = require('../codes');

exports.userNotFoundError = (message = 'Utilisateur introuvable.', errorCode = ERROR_CODES.USER_NOT_FOUND) =>
  createError(message, HTTP_STATUS.NOT_FOUND, errorCode);

exports.userAlreadyExistsError = (
  message = 'Cet utilisateur existe déjà.',
  errorCode = ERROR_CODES.USER_ALREADY_EXISTS,
) => createError(message, HTTP_STATUS.CONFLICT, errorCode);
```

Le service métier peut alors rester lisible :

```js
if (!user) {
  throw userNotFoundError();
}
```

> Ne jamais écrire `throw 'Utilisateur introuvable'` ni `throw new Error('...')` pour une erreur
> métier : ces erreurs ne portent ni statut HTTP ni code stable.

## 6. Normaliser les erreurs techniques

Toutes les erreurs ne viennent pas du métier. Les ORM, JWT, Multer ou le runtime produisent leurs
propres erreurs. Le normaliseur les convertit vers `AppError`.

| Erreur d'origine                   | Normalisation recommandée                   |
| ---------------------------------- | ------------------------------------------- |
| `CastError` (identifiant invalide) | Erreur de validation `400`                  |
| `ValidationError` (ORM)            | Erreur de validation `400`                  |
| Duplicate key (`11000`, `P2002`)   | Conflit `409`                               |
| Ressource absente (`P2025`)        | Ressource introuvable `404`                 |
| `JsonWebTokenError`                | Jeton invalide `401`                        |
| `TokenExpiredError`                | Jeton expiré `401`                          |
| Erreur de taille Multer            | Validation `400`                            |
| Erreur inconnue                    | Conservée pour le handler, qui répond `500` |

```js
// src/middlewares/errorNormalizer.middleware.js
const errors = require('../errors');

const normalizeError = (err) => {
  if (err instanceof errors.AppError) {
    return err;
  }

  if (err.name === 'CastError') {
    return errors.invalidFormatError(err.path, `Valeur invalide pour le champ "${err.path}".`);
  }

  if (err.name === 'ValidationError') {
    return errors.validationError('Erreur de validation.');
  }

  if (err.code === 11000 || err.code === 'P2002') {
    return errors.resourceAlreadyExistsError('Cette ressource existe déjà.');
  }

  return err;
};

exports.errorNormalizer = normalizeError;
```

Règles :

- le normaliseur ne doit jamais envoyer de réponse ;
- il ne doit pas masquer une erreur inconnue : il la laisse au handler ;
- il doit rester indépendant du controller ;
- les correspondances ORM doivent être adaptées à la base utilisée.

## 7. Construire la réponse HTTP une seule fois

Le handler reçoit l'erreur normalisée et produit le contrat final.

```js
// src/middlewares/errorHandler.middleware.js
const config = require('../config/env.config');
const { errorNormalizer } = require('./errorNormalizer.middleware');

exports.errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const error = errorNormalizer(err);
  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational === true;

  if (!isOperational) {
    console.error('Erreur inattendue', err);
  }

  const response = {
    success: false,
    statusCode,
    message: isOperational ? error.message : 'Erreur serveur interne',
    data: null,
  };

  if (config.nodeEnv === 'development') {
    response.debug = {
      code: error.errorCode || 'SERVER_ERROR',
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      stack: error.stack,
    };
  }

  return res.status(statusCode).json(response);
};
```

Contrat de réponse recommandé :

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Utilisateur introuvable.",
  "data": null
}
```

Règles de sécurité :

- ne jamais renvoyer `err.stack` en production ;
- ne jamais exposer une requête SQL, un nom de collection ou un détail d'infrastructure ;
- journaliser les erreurs non opérationnelles avec un identifiant de requête ;
- conserver les erreurs opérationnelles lisibles pour l'utilisateur.

## 8. Gérer les routes inconnues

Une route inconnue doit passer par le même circuit :

```js
// src/middlewares/notFound.middleware.js
const errors = require('../errors');

exports.notFound = (req, res, next) => {
  next(errors.resourceNotFoundError('La ressource demandée est introuvable.', errors.ROUTE_NOT_FOUND));
};
```

## 9. Ordre d'enregistrement dans Express

L'ordre est important : le 404 et le handler doivent être déclarés **après toutes les routes**.

```js
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);
```

Si `errorHandler` est déclaré avant les routes, il ne recevra jamais leurs erreurs.

## 10. Utilisation dans les controllers et services

Le service métier lève une erreur de domaine :

```js
// src/services/users/user.service.js
const { userNotFoundError } = require('../../errors');

exports.getById = async function getById(id) {
  const user = await userRepository.findById(id);

  if (!user) {
    throw userNotFoundError();
  }

  return user;
};
```

Le controller laisse remonter l'erreur :

```js
// src/controllers/user.controller.js
exports.getById = async (req, res, next) => {
  try {
    const user = await userService.getById(req.params.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
```

Il est aussi possible d'utiliser un wrapper asynchrone pour éviter les `try/catch` répétitifs :

```js
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get('/:id', asyncHandler(userController.getById));
```

Règles :

- un service ne doit jamais appeler `res.status()` ;
- un controller ne doit pas construire un message d'erreur métier ;
- une erreur attrapée doit être transmise à `next(error)`, pas transformée en réponse locale ;
- ne pas avaler une erreur sans la journaliser.

## 11. Sécurité et observabilité

- Utiliser un identifiant de requête (`req.id`) dans les logs.
- Journaliser les erreurs non opérationnelles avec la stack.
- Ne jamais journaliser de mot de passe, token ou donnée personnelle sensible.
- Renvoyer un code stable (`errorCode`) au frontend, pas un message technique.
- Prévoir une alerte sur les erreurs `500` répétées.
- Garder les messages utilisateur en français et les détails techniques dans les logs.

## 12. Tests recommandés

| Niveau      | Test                                                                   |
| ----------- | ---------------------------------------------------------------------- |
| Factory     | Vérifier `message`, `statusCode`, `errorCode`, `isOperational`         |
| Domaines    | Vérifier les valeurs par défaut et les codes                           |
| Normaliseur | Vérifier chaque type d'erreur technique                                |
| Handler     | Vérifier le statut, le format JSON et le mode production/développement |
| 404         | Vérifier qu'une route inconnue passe par `notFound`                    |
| Intégration | Vérifier qu'une route renvoie le contrat attendu                       |

## 13. Anti-patterns à éviter

| Anti-pattern                                            | Problème                          | Correction                        |
| ------------------------------------------------------- | --------------------------------- | --------------------------------- |
| Réponses d'erreur différentes selon les controllers     | Contrat instable pour le frontend | Centraliser dans `errorHandler`   |
| `throw 'message'` ou `throw new Error()` pour le métier | Pas de statut ni de code stable   | Utiliser une factory de domaine   |
| `res.status(...).json(...)` dans un service             | Le métier dépend d'Express        | Laisser remonter l'erreur         |
| Stack trace en production                               | Fuite d'information               | Réserver `debug` au développement |
| Message brut de l'ORM renvoyé au client                 | Fuite de détails internes         | Normaliser puis masquer           |
| Codes d'erreur dupliqués                                | Incohérence frontend              | Centraliser dans `codes/`         |
| `catch` vide                                            | Erreur silencieuse                | Journaliser ou propager           |
| Statut HTTP choisi dans plusieurs couches               | Comportement imprévisible         | Un seul handler décide            |

## 14. Checklist d'implémentation

1. Créer `AppError` avec `statusCode`, `errorCode` et `isOperational`.
2. Créer la factory `createError()`.
3. Créer les codes par domaine et leur barrel.
4. Créer les fonctions d'erreur par domaine.
5. Créer le barrel global `errors/index.js`.
6. Créer le normaliseur pour les erreurs ORM/JWT/Multer.
7. Créer le handler avec un contrat JSON unique.
8. Créer le middleware 404.
9. Enregistrer `notFound` puis `errorHandler` après les routes.
10. Faire lever les erreurs métier par les services.
11. Faire remonter les erreurs depuis les controllers avec `next(error)`.
12. Tester les factories, le normaliseur et le handler.
