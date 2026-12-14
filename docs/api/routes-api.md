# Documentation API

[← Index documentation](../README.md)

## Point d'entrée principal

Toutes les routes de l'API sont accessibles via le préfixe `/api/v1` :

| Méthode | Route                   | Description                                      |
| ------- | ----------------------- | ------------------------------------------------ |
| `GET`   | `/`                     | Health check (« API is running »).               |
| `POST`  | `/api/v1/auth/register` | Inscription du personnel (`ADMIN`, `LIBRARIAN`). |

Le détail de chaque endpoint est documenté par domaine dans
[docs/domains/](../domains/auth/README.md) (voir
[01-authentication.md](../domains/auth/api/01-authentication.md) pour l'inscription).

> Seules les routes **implémentées** sont listées ici. Les domaines à venir
> (livres, membres, prêts) seront ajoutés à ce tableau au fur et à mesure de
> leur mise en place, conformément au
> [protocole de mise à jour](../internal/ai-update-protocol.md).

## Authentification

La stack prévoit une authentification **JWT** (access token + refresh token
en cookie `httpOnly`, mot de passe haché avec argon2). À ce jour, aucune
route protégée n'est encore implémentée : l'inscription est publique.

Lorsqu'une route protégée sera ajoutée, le token devra être envoyé dans le
header `Authorization` :

```text
Authorization: Bearer <votre_token_jwt>
```

## Conventions et erreurs

- Format des requêtes et réponses : [conventions.md](../reference/conventions.md)
- Enveloppe et codes d'erreur : [errors.md](../reference/errors.md)
