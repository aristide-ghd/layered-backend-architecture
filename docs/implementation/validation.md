# Implémentation de la validation des données dans layered-backend-architecture

[← Guide universel](../guides/validation.md) · [Index documentation](../README.md)

Cette note décrit l'implémentation **actuelle** de la validation des données dans ce projet. Elle est destinée à l'équipe du projet et ne fait pas partie du guide générique.

## 1. Flux d'une requête validée

```text
Requête HTTP
    │
    ▼
Route Express
    │
    ▼
Middleware de validation Joi  ← valide et transforme req[source]
    │
    ├── succès → contrôleur → service → repository
    │
    └── échec  → AppError 400 (gestion centralisée des erreurs)
```

La validation intervient **avant** le contrôleur. Si elle échoue, le contrôleur n'est jamais appelé.

## 2. Fichiers impliqués

| Fichier                             | Rôle                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `src/middlewares/joi.middleware.js` | Middleware `joiValidator` : exécute le schéma, remplace `req[source]`, transmet l'erreur.        |
| `src/validators/auth.validator.js`  | Schéma Joi pour l'inscription (`name`, `email`, `password`).                                     |
| `src/validators/index.js`           | Barrel : exporte tous les validators via spread operator.                                        |
| `src/routes/auth.routes.js`         | Applique `middlewares.validate(validators.authRegisterSchema)` sur `POST /api/v1/auth/register`. |
| Tests existants                     | `tests/unit/validators/auth.validator.test.js`, `tests/integration/auth.routes.test.js`.         |

## 3. Contrat du middleware

Signature :

```text
middlewares.validate(schema, source = 'body')
```

Valeurs possibles pour `source` : `'body'`, `'params'` ou `'query'`.

Le middleware appelle :

```js
schema.validate(req[source], {
  convert: true,
  abortEarly: true,
  stripUnknown: false,
});
```

Conséquences importantes :

| Option                | Comportement réel                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `convert: true`       | Joi convertit les types : `"42"` devient `42`, une chaîne de date devient un `Date`, etc.                   |
| `abortEarly: true`    | Seule la **première** erreur est renvoyée.                                                                  |
| `stripUnknown: false` | Les champs inconnus ne sont **pas** supprimés. Ne pas compter sur Joi pour filtrer les champs non déclarés. |

En cas de succès, `req[source]` est **remplacé** par la valeur transformée par Joi. Le contrôleur
reçoit donc les données converties, pas les valeurs brutes de la requête.

Cas particulier de `req.query` : Express 5 re-parse l'URL à chaque accès. Le middleware fige donc
la valeur validée sur la requête via `Object.defineProperty`:

```js
Object.defineProperty(req, 'query', {
  value,
  writable: true,
  configurable: true,
});
```

En cas d'échec, le middleware transmet une `AppError` au gestionnaire central ; il ne construit pas lui-même la réponse HTTP.

## 4. Format de la réponse d'erreur

Une réponse standardisée est produite par le gestionnaire d'erreurs (`errorHandler`), comme pour toutes les erreurs applicatives :

```json
{
  "success": false,
  "statusCode": 400,
  "message": "L'email est requis.",
  "data": null
}
```

## 5. Convention d'écriture d'un validator

- Un fichier par domaine : `src/validators/<domaine>.validator.js`.
- Exporter un schéma nommé `<action>Dto` (convention héritée des anciens DTO).
- Le schéma doit être **plat** : il décrit directement le contenu de `req.body`, `req.params` ou `req.query`. Ne pas l'envelopper dans `Joi.object({ body: ... })`.
- Utiliser `.messages()` pour fournir des messages en français.
- Utiliser `.trim()` pour les chaînes, `.valid(...)` pour les énumérations, `.regex(...)` ou `.hex().length(24)` pour les identifiants.
- Documenter le schéma avec un commentaire JSDoc au-dessus du schéma.
- Exporter le schéma dans le barrel `src/validators/index.js`.

Exemple réel (`src/validators/auth.validator.js`) :

```js
const Joi = require('joi');

/**
 * Schéma Joi du corps d'inscription (name, email, password).
 */
exports.authRegisterSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Le nom est requis.',
    'string.base': 'Le nom doit être une chaîne de caractères.',
    'string.empty': 'Le nom est requis.',
    'string.min': 'Le nom doit contenir au moins 2 caractères.',
    'string.max': 'Le nom ne peut pas dépasser 100 caractères.',
  }),
  email: Joi.string().trim().lowercase().email().required().messages({
    'any.required': "L'email est requis.",
    'string.base': "L'email doit être une chaîne de caractères.",
    'string.empty': "L'email est requis.",
    'string.email': "L'email doit être une adresse email valide.",
  }),
  password: Joi.string().min(8).required().messages({
    'any.required': 'Le mot de passe est requis.',
    'string.base': 'Le mot de passe doit être une chaîne de caractères.',
    'string.empty': 'Le mot de passe est requis.',
    'string.min': 'Le mot de passe doit contenir au moins 8 caractères.',
  }),
});
```

## 6. Utilisation dans une route

Validation du body, source par défaut :

```js
const middlewares = require('../middlewares');
const validators = require('../validators');
const controllers = require('../controllers');

router.post('/register', middlewares.validate(validators.authRegisterSchema), controllers.registerUser);
```

Validation des paramètres d'URL :

```js
router.get(
  '/getInfosPatient/:id_patient',
  middlewares.authMiddleware,
  middlewares.checkPermission('Medecin'),
  middlewares.validate(validators.patientIdDto, 'params'),
  doctorControllers.getInfosPatient,
);
```

## 7. Validators existants

| Export               | Fichier             | Route concernée              |
| -------------------- | ------------------- | ---------------------------- |
| `authRegisterSchema` | `auth.validator.js` | `POST /api/v1/auth/register` |

## 8. Ajouter un validator

1. Créer `src/validators/<domaine>.validator.js` avec un schéma Joi plat.
2. L'exporter dans `src/validators/index.js` :

```js
const monDomaine = require('./monDomaine.validator');

module.exports = {
  // ...
  ...monDomaine,
};
```

3. L'appliquer dans la route, avant le controller :

```js
router.post('/ma-route', middlewares.joiValidator(validators.<action>Dto), monController.maRoute);
```

4. Si la validation porte sur `params` ou `query`, passer le second argument :

```js
middlewares.joiValidator(validators.<action>Dto, 'params');
```

## 9. Pièges à éviter

| Piège                                                 | Conséquence                                                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Envelopper le schéma dans `Joi.object({ body: ... })` | Le middleware valide déjà `req.body` : la validation échoue ou ne contrôle pas les bons champs.       |
| Croire que `stripUnknown` est actif                   | Les champs inconnus restent présents dans `req.body`.                                                 |
| Oublier que `req[source]` est remplacé                | Les controllers reçoivent des valeurs converties, pas les valeurs d'origine.                          |
| Compter sur plusieurs erreurs                         | `abortEarly: true` ne renvoie que la première erreur.                                                 |
| Utiliser `.allow('')` sans réfléchir                  | Une chaîne vide peut être acceptée et provoquer des incohérences en base.                             |
| Confondre validation et autorisation                  | Le middleware de validation ne remplace ni l'authentification ni les permissions.                     |
| Construire une réponse dans le validator ou la route  | La réponse d'erreur doit rester centralisée dans `errorHandler`.                                      |
| Ajouter un upload de fichier sans nettoyage           | Si un middleware d'upload est ajouté, prévoir la suppression du fichier lorsque la validation échoue. |

## 10. Tests recommandés

- Tester chaque schéma avec des données valides, invalides et des champs inconnus.
- Tester le middleware avec un `req` simulé pour vérifier :
  - le remplacement de `req[source]` ;
  - la transmission d'une `AppError` 400 en cas d'échec ;
  - le cas particulier de `req.query`.
- Vérifier que les routes critiques utilisent bien le validator attendu.

Tests existants :

| Fichier                                        | Couverture                                                 |
| ---------------------------------------------- | ---------------------------------------------------------- |
| `tests/unit/validators/auth.validator.test.js` | Champs requis, formats, normalisation `name`/`email`.      |
| `tests/unit/middleware/joi.middleware.test.js` | Transformation du body, `AppError` 400, `req.query` figée. |
| `tests/integration/auth.routes.test.js`        | Comportement de la route d'inscription de bout en bout.    |
