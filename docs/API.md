# API — Référence

## Conventions

- **Préfixe** : tous les endpoints métier sont montés sous `/api/v1`.
- **Contenu** : requêtes et réponses en `application/json`.
- **Nommage** : `camelCase`.
- **Dates** : ISO 8601 (`2026-12-06T12:00:00.000Z`).
- **Identifiants** : UUID.

## Format des réponses

### Succès

```json
{
    "success": true,
    "statusCode": 201,
    "message": "Utilisateur créé avec succès.",
    "data": {}
}
```

### Erreur

```json
{
    "success": false,
    "statusCode": 409,
    "message": "Cette adresse email est déjà utilisée.",
    "data": null
}
```

> En développement (`NODE_ENV=development`), une clé `debug` est ajoutée :
> `{ code, timestamp, path, stack }`. Voir [ERRORS.md](ERRORS.md).

## Health check

| Méthode | Chemin | Description                                                  |
| ------- | ------ | ------------------------------------------------------------ |
| `GET`   | `/`    | Vérifie que l'API répond (`API is running`). Hors `/api/v1`. |

## Authentification

| Méthode | Chemin                  | Description                   |
| ------- | ----------------------- | ----------------------------- |
| `POST`  | `/api/v1/auth/register` | Inscription d'un utilisateur. |

> La connexion et la gestion de session ne sont pas encore implémentées ; elles
> seront ajoutées à cette référence une fois disponibles.

### POST /api/v1/auth/register

Crée un compte pour le personnel de la bibliothèque.

**Corps de la requête**

| Champ      | Type   | Contraintes                                   |
| ---------- | ------ | --------------------------------------------- |
| `name`     | string | requis, 2 à 100 caractères                    |
| `email`    | string | requis, email valide, normalisé en minuscules |
| `password` | string | requis, 8 caractères minimum                  |

```json
{
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "password": "motdepasse-solide"
}
```

**Réponse `201`**

```json
{
    "success": true,
    "statusCode": 201,
    "message": "Utilisateur créé avec succès.",
    "data": {
        "id": "0f8fad5b-d9cb-469f-a165-70867728950e",
        "name": "Ada Lovelace",
        "email": "ada@example.com",
        "role": "LIBRARIAN",
        "createdAt": "2026-12-06T12:00:00.000Z",
        "updatedAt": "2026-12-06T12:00:00.000Z"
    }
}
```

Le mot de passe n'est jamais renvoyé. Le rôle par défaut est `LIBRARIAN`.

**Erreurs**

| HTTP  | Code                   | Cas                                                                        |
| ----- | ---------------------- | -------------------------------------------------------------------------- |
| `400` | `VALIDATION_ERROR`     | Corps invalide (champ manquant, email mal formé, mot de passe trop court). |
| `409` | `EMAIL_ALREADY_EXISTS` | Email déjà utilisé.                                                        |

## Hors périmètre actuel

Les endpoints non listés ci-dessus (connexion, livres, membres, prêts) ne sont
pas encore implémentés. Ils ne sont volontairement pas documentés tant qu'ils
n'existent pas ; la feuille de route est tenue dans le [changelog](CHANGELOG.md).
