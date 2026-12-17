# Architecture

Ce projet illustre une **architecture en couches** (_layered architecture_, aussi appelée _n-tier_) organisée **par couche technique** (_package-by-layer_) et inspirée du **Service Layer pattern** de Martin Fowler.

> **Ce que ce projet n'est pas** : ce n'est pas de la _Clean Architecture_, de l'_Onion Architecture_ ou de l'_Hexagonal Architecture_ au sens strict. Dans ces modèles, les dépendances sont inversées via des ports/interfaces et le domaine ne dépend jamais de l'infrastructure. Ici, la dépendance `service → repository` pointe directement vers une couche concrète : c'est du _layered_ classique, volontairement simple.

---

## Couches et responsabilités

| Dossier         | Responsabilité unique                                 | Ce qu'on y met                                                                                                                                     |
| --------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config/`       | Charger et valider la configuration technique.        | Lecture de l'environnement, validation Joi. Pas de logique métier.                                                                                 |
| `routes/`       | Déclarer le contrat HTTP.                             | Méthode + chemin → middlewares + contrôleur. Aucune décision métier.                                                                               |
| `middlewares/`  | Traiter une préoccupation transversale du cycle HTTP. | Auth, validation, rate-limit, 404, gestion des erreurs. Un middleware = une tâche.                                                                 |
| `validators/`   | Vérifier la **forme** des entrées HTTP.               | Schémas Joi pour body/params/query. Pas de règle métier, pas de BDD.                                                                               |
| `controllers/`  | Adapter HTTP ↔ cas d'usage.                           | Lire `req`, appeler un service, écrire `res`. Pas de logique métier, pas de BDD.                                                                   |
| `services/`     | Orchestrer un cas d'usage.                            | Enchaîner `rules`, `helpers`, `builders`, `repositories` et `views`. Aucun accès à `req`/`res` ni à Prisma.                                        |
| `repositories/` | Accéder à la base de données.                         | Requêtes et mutations via Prisma. Aucune règle métier, aucune connaissance de HTTP.                                                                |
| `rules/`        | Vérifier une règle métier pure.                       | Fonctions qui examinent les données et lèvent une erreur typée si la règle échoue. Pas d'I/O.                                                      |
| `helpers/`      | Porter une opération métier réutilisable.             | Calculs, normalisation, sélection de données, logique conditionnelle métier. Peut appeler `rules`, `builders`, `repositories`, `utils` et `views`. |
| `builders/`     | Assembler des données déjà déterminées.               | Construire l'objet final (ex. payload Prisma). Ne choisit rien, ne lit rien, ne lève aucune erreur métier.                                         |
| `views/`        | Définir les projections de lecture.                   | Objets `select` Prisma (`{ champ: true }`) décrivant les champs à renvoyer. Passés en argument aux repositories par la couche appelante.           |
| `utils/`        | Fournir des fonctions techniques génériques.          | Dates, formatage, manipulation pure. Indépendant du métier et de l'I/O.                                                                            |
| `errors/`       | Définir les erreurs applicatives.                     | `AppError`, codes stables, fabriques par domaine.                                                                                                  |
| `integrations/` | Encapsuler un système externe.                        | Email, paiement, stockage… Appelés derrière un repository.                                                                                         |
| `constants/`    | Centraliser les valeurs partagées.                    | Statuts HTTP, enums, messages stables.                                                                                                             |

---

## Sens des dépendances

Le flux descend toujours, sans cycle :

```text
HTTP
 ↓
routes → middlewares / validators
 ↓
controllers
 ↓
services ──────────────┬──────────────┐
 ↓                     ↓              ↓
repositories          rules         builders
 ↓
lib/prisma → PostgreSQL
```

Règles :

- `routes` et `controllers` appellent les `services`.
- Un `service` peut appeler `rules`, `helpers`, `builders`, `repositories`, `utils` et `views`.
- Un `helper` peut appeler `rules`, `builders`, `repositories`, `utils` et `views`.
- `utils` est une couche technique sans métier, utilisable par toute couche située au-dessus (jamais l'inverse).
- Un `builder` n'appelle **personne**.
- Une `rule` n'appelle **personne** (et n'a aucune I/O).
- Un `repository` n'appelle **aucune couche métier** ; il peut déléguer à `integrations`.
- Une `view` est un descripteur de projection (`select`) passé en argument aux `repositories` ; la couche appelante (`service`/`helper`) choisit la projection à appliquer.
- Seul un `repository` importe `lib/prisma`. Aucune autre couche ne connaît Prisma.

---

## Frontières entre couches métier

- **`rules/`** répond à « _cette opération respecte-t-elle la règle ?_ ». Une règle échouée lève une erreur métier typée ; elle ne répond jamais elle-même.
- **`helpers/`** répond à « _quelles données retenir, et quel traitement métier réutilisable appliquer ?_ ». Il porte la logique conditionnelle, délègue les vérifications aux `rules`, l'accès aux données aux `repositories` et l'assemblage aux `builders`.
- **`builders/`** répond uniquement à « _comment mettre ces données dans la forme attendue ?_ ». Aucun choix, aucune condition, aucune I/O.
- **`services/`** répond à « _dans quel ordre appeler les opérations de ce cas d'usage ?_ ». Orchestration linéaire uniquement.

> **Convention de ce projet** : par choix pédagogique, un `service` ne contient ni `if`, ni `switch`, ni calcul, ni assemblage. Toute décision conditionnelle vit dans une `rule` ou un `helper`. Ce n'est pas un standard universel : c'est une contrainte assumée pour rendre chaque couche immédiatement identifiable.

---

## Flux d'une erreur

```text
rule / helper / repository
   ↓ lève une AppError (ou une erreur technique Prisma/JWT)
service → controller → middleware errorHandler
   ↓ normalizeError() traduit le technique en applicatif
réponse JSON { success: false, statusCode, message, data: null }
```

- Les couches métier **lèvent** des erreurs ; elles ne construisent jamais de réponse HTTP.
- Seul `middlewares/errorHandler` **traduit** une erreur en réponse HTTP.
- `middlewares/errorNormalizer` convertit les erreurs techniques (Prisma `P2002`, JWT…) en erreurs applicatives.

---

## Convention de nommage

| Élément           | Convention                  | Exemple                                 |
| ----------------- | --------------------------- | --------------------------------------- |
| Fichier de couche | `<domaine>.<couche>.js`     | `auth.service.js`, `user.repository.js` |
| Contrôleur        | `<domaine>.controller.js`   | `auth.controller.js`                    |
| Service           | `<domaine>.service.js`      | `auth.service.js`                       |
| Repository        | `<domaine>.repository.js`   | `user.repository.js`                    |
| Rule              | `<domaine>.<règle>.rule.js` | `auth.emailAvailable.rule.js`           |
| Helper            | `<domaine>.helper.js`       | `auth.helper.js`                        |
| Builder           | `<domaine>.builder.js`      | `user.builder.js`                       |
| Vue               | `<domaine>.view.js`         | `user.view.js`                          |
| Validator         | `<domaine>.validator.js`    | `auth.validator.js`                     |
| Route             | `<domaine>.routes.js`       | `auth.routes.js`                        |

> Un seul fichier par domaine et par couche : il regroupe toutes les fonctions du domaine pour cette couche (`auth.service.js` contient `registerUser`, puis `login` à venir, etc.). Seule exception : `rules/`, où une règle = un fichier. Comme les barrels agrègent plusieurs domaines par spread, les fonctions génériques sont qualifiées par domaine (`createUser`, `findUserByEmail`, `buildUserCreatePayload`) pour éviter les collisions.

### Barrels de couche

Chaque couche (`config`, `controllers`, `services`, `repositories`, `rules`, `helpers`, `builders`, `utils`, `validators`, `views`) expose un `index.js` qui réexporte ses modules et sert de point d'entrée unique :

```js
// src/services/auth.service.js
const repositories = require('../repositories');
const helpers = require('../helpers');
const views = require('../views');

exports.registerUser = async (data) => {
  const payload = await helpers.prepareRegistration(data);
  return repositories.createUser(payload, views.USER_PUBLIC_VIEW);
};
```

- Le barrel agrège ses modules par spread : `module.exports = { ...userRepository };`.
- Une couche importe une autre couche via son barrel, jamais un fichier interne (`../repositories`, pas `../repositories/user.repository`).
- En principe, seul le barrel importe les fichiers de sa propre couche. Exception : un module interne peut importer un autre module de sa couche directement si passer par le barrel créerait un cycle (ex. `errorHandler` → `errorNormalizer`).

---

## Convention de documentation du code (JSDoc)

Chaque fonction exportée porte un court commentaire JSDoc décrivant **ce qu'elle
fait** (son intention), pas sa signature.

- **Une description uniquement** : pas de `@param`, pas de `@returns`, pas de
  types. La signature et les types sont déjà portés par le code.
- Une ou deux phrases en français, à l'infinitif ou au présent, centrées sur la
  responsabilité de la fonction.
- Le JSDoc ne duplique pas la logique : il ne détaille pas les étapes internes.

```js
/**
 * Crée un utilisateur, avec la projection fournie.
 */
exports.createUser = (data, views) => prisma.user.create({ data, select: views });
```

---

## Critère de décision

Avant d'ajouter une couche ou un fichier, se poser la question : **« quel est son unique motif de changement ? »**

- Une règle métier change → `rules/`.
- La façon d'assembler un objet change → `builders/`.
- La façon d'accéder aux données change → `repositories/`.
- L'ordre des étapes d'un cas d'usage change → `services/`.

Si une réponse touche plusieurs couches, c'est souvent le signe qu'un fichier mélange des responsabilités.

---

## Documentation associée

- [Gestion centralisée des erreurs](../errors/guide-gestion-erreurs-centralisee.md) et
  [son implémentation dans le projet](../errors/implementation-erreurs-layered-backend.md)
- [Validation des données](../validation/validation-donnees.md)
- [Intégration Prettier](../tooling/guide-integration-prettier.md) et
  [son implémentation dans le projet](../tooling/implementation-prettier-layered-backend.md)
- [Guide générique d'intégration email](../email/guide-integration-email.md) et son
  [implémentation dans le projet](../email/implementation-email-layered-backend.md)
- [Guide générique d'intégration Jest](../testing/guide-integration-jest.md) et son
  [implémentation dans le projet](../testing/implementation-jest-layered-backend.md)
