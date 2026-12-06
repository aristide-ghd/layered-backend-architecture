# Authentification

## Principe

L'utilisateur de l'API est le **personnel** de la bibliothèque (modèle `User`,
rôles `ADMIN` / `LIBRARIAN`). Les membres de la bibliothèque (modèle `Member`)
sont des données gérées, pas des comptes connectés.

## Inscription — implémenté

`POST /api/v1/auth/register`

### Chaîne de traitement (par couche)

```text
route → validator → controller → service → helper → rule → repository → Prisma
```

1. **validator** (`auth.validator.js`) : valide la forme (`name`, `email`, `password`).
2. **controller** (`auth.controller.js`) : lit le corps, appelle le service.
3. **service** (`auth.service.js`) : enchaîne préparation puis création.
4. **helper** (`auth.helper.js`) : vérifie l'email libre, hache le mot de passe,
   assemble le payload via le builder.
5. **rule** (`auth.emailAvailable.rule.js`) : lève `EMAIL_ALREADY_EXISTS` si l'email
   est déjà utilisé.
6. **repository** (`user.repository.js`) : `createUser` via Prisma, avec la
   projection publique fournie par la vue.

### Règles

| Champ      | Règle                                                       |
| ---------- | ----------------------------------------------------------- |
| `name`     | requis, 2 à 100 caractères                                  |
| `email`    | requis, email valide, normalisé (trim + minuscules), unique |
| `password` | requis, 8 caractères minimum                                |

- Le mot de passe est haché avec **argon2** avant stockage (`passwordHash`).
- Le rôle est `LIBRARIAN` par défaut ; il n'est pas modifiable via l'inscription.
- La réponse utilise `USER_PUBLIC_VIEW` : `passwordHash` n'est jamais exposé.
- L'unicité de l'email est garantie par la contrainte `@unique` (filet de
  sécurité), en plus de la règle applicative.

## Non implémenté

La connexion, le renouvellement de session et la vérification d'email ne sont
pas encore développés. Ils seront documentés une fois disponibles.
