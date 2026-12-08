# Gestion des erreurs asynchrones dans les contrôleurs

## Contexte

Les contrôleurs du projet sont des fonctions `async` qui délèguent le travail
aux services. Aucun d'eux n'utilise de `try/catch` pour transmettre les erreurs
via `next(error)`. Ce choix est volontaire et repose sur le comportement
d'Express 5.

## Comportement d'Express 5

Le projet utilise **Express 5** (`express: ^5.2.1`). Depuis cette version, les
handlers `async` sont gérés nativement : lorsqu'une promesse retournée par un
handler est rejetée, Express l'attrape automatiquement et appelle `next(err)`
lui-même.

Un `try/catch` explicite est donc **redondant** dans ce projet.

## Flux d'une erreur depuis un contrôleur

```text
controller (async, sans try/catch)
   ↓ rejet de promesse (service/règle/repository)
Express 5 → next(err) automatique
   ↓
middlewares.notFound (ignoré, une erreur est déjà présente)
   ↓
middlewares.errorNormalizer → traduit Prisma/JWT en AppError
   ↓
middlewares.errorHandler → réponse JSON cohérente
```

Illustration avec `src/controllers/auth.controller.js` :

```js
exports.registerUser = async (req, res) => {
    const user = await services.registerUser(req.body);
    return res.status(HTTP_STATUS.CREATED).json({ ... });
};
```

Si `services.registerUser` lève une erreur, Express 5 appelle `next(err)` et
l'erreur est traitée par `errorHandler` (`src/app.js`).

## Différence avec Express 4

En **Express 4**, ce comportement n'existe pas : une promesse rejetée dans un
handler `async` n'était pas transmise à `next`, et la requête restait bloquée
(sans réponse ni erreur). Deux solutions étaient alors nécessaires :

- un `try/catch` explicite :

  ```js
  exports.registerUser = async (req, res, next) => {
      try {
          const user = await services.registerUser(req.body);
          return res.status(HTTP_STATUS.CREATED).json({ ... });
      } catch (error) {
          return next(error);
      }
  };
  ```

- ou un wrapper utilitaire (`asyncHandler`) chargé de faire le `next(error)`.

## Convention du projet

- Les contrôleurs `async` **n'ont pas besoin** de `try/catch` : Express 5
  propage l'erreur vers le middleware centralisé.
- Les couches métier **lèvent** des erreurs typées ; elles ne construisent
  jamais de réponse HTTP.
- Seul `middlewares/errorHandler` traduit une erreur en réponse HTTP.

> Si le projet revenait à Express 4, il faudrait réintroduire un mécanisme
> explicite (`try/catch` ou `asyncHandler`) sur **tous** les contrôleurs
> asynchrones.
