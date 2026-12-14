# Validation des données

[← Index documentation](../README.md)

La validation est la **frontière de confiance** de l'API : elle vérifie et normalise les données
entrantes avant qu'elles n'atteignent les couches métiers et la base de données.

Ce guide est **indépendant du projet** : les principes s'appliquent à n'importe quelle API
Node.js/Express qui utilise Joi. Pour la configuration propre à ce dépôt, voir
[Implémentation de la validation](../implementation/validation.md).

## 1. Flux d'une requête validée

```text
Requête HTTP
    │
    ▼
Route Express
    │
    ▼
Middleware de validation (Joi)  ← valide et transforme l'entrée (body, params ou query)
    │
    ├── succès → contrôleur → service → repository
    │
    └── échec  → erreur 400 (gestion centralisée des erreurs)
```

La validation intervient **avant** le contrôleur. Si elle échoue, le contrôleur n'est jamais appelé.

## 2. Contrat du middleware

Signature générique :

```text
validationMiddleware(schema, source = 'body')
```

Valeurs possibles pour `source` : `'body'`, `'params'` ou `'query'`.

Le middleware appelle Joi :

```js
schema.validate(req[source], {
  convert: true,
  abortEarly: true,
  stripUnknown: false,
});
```

Conséquences importantes :

| Option                | Comportement réel                                                                    |
| --------------------- | ------------------------------------------------------------------------------------ |
| `convert: true`       | Joi convertit les types : `"42"` devient `42`, une chaîne de date devient un `Date`. |
| `abortEarly: true`    | Seule la **première** erreur est renvoyée.                                           |
| `stripUnknown: false` | Les champs inconnus ne sont **pas** supprimés.                                       |

En cas de succès, `req[source]` est remplacé par la valeur transformée. Le contrôleur reçoit
donc les données converties, pas les valeurs brutes.

En cas d'échec, le middleware transmet une erreur applicative au gestionnaire central ; il ne
construit pas lui-même la réponse HTTP.

## 3. Format de la réponse d'erreur

Une réponse standardisée est produite par le gestionnaire d'erreurs :

```json
{
  "success": false,
  "statusCode": 400,
  "message": "message descriptif de l'erreur",
  "data": null
}
```

## 4. Convention d'écriture d'un validator

- Un fichier par domaine : `src/validators/<domaine>.validator.js`.
- Le schéma Joi doit être **plat** : il décrit directement le contenu de `req.body`,
  `req.params` ou `req.query`. Ne pas l'envelopper dans `Joi.object({ body: ... })`.
- Utiliser `.messages()` pour fournir des messages en français.
- Utiliser `.trim()` pour les chaînes, `.valid(...)` pour les énumérations, `.regex(...)` ou
  `.hex().length(24)` pour les identifiants.
- Documenter le schéma avec un commentaire JSDoc.
- Exporter le schéma depuis le barrel `src/validators/index.js`.

Exemple :

```js
const Joi = require('joi');

exports.connexionDto = Joi.object({
  email: Joi.string().trim().email().required().messages({
    'any.required': "L'email est requis",
    'string.email': "L'email est invalide",
  }),
  motDePasse: Joi.string().min(6).required(),
});
```

## 5. Ajouter un validator

1. Créer le fichier de schéma Joi.
2. L'exporter dans le barrel de la couche validators.
3. L'appliquer dans la route, avant le contrôleur :

```js
router.post('/login', validationMiddleware(validators.connexionDto), controller.connexion);
```

4. Pour la query ou les params, passer le second argument :

```js
router.get('/users/:id', validationMiddleware(validators.idDto, 'params'), controller.getUser);
```

## 6. Pièges à éviter

| Piège                                                 | Conséquence                                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Envelopper le schéma dans `Joi.object({ body: ... })` | Le middleware valide déjà `req.body` : la validation échoue ou cible les mauvais champs. |
| Croire que `stripUnknown` est actif                   | Les champs inconnus restent présents dans `req.body`.                                    |
| Oublier que `req[source]` est remplacé                | Le contrôleur reçoit des valeurs converties, pas les valeurs d'origine.                  |
| Compter sur plusieurs erreurs                         | `abortEarly: true` ne renvoie que la première erreur.                                    |
| Confondre validation et autorisation                  | Le middleware de validation ne remplace pas l'authentification ni les permissions.       |

## 7. Tests recommandés

- Tester chaque schéma avec des données valides, invalides et des champs inconnus.
- Tester le middleware pour vérifier le remplacement de `req[source]` et le format de la réponse d'erreur.
- Vérifier que les routes critiques utilisent bien le validator attendu.
