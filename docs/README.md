# Documentation — API Bibliothèque

Documentation de l'API de gestion de prêts de bibliothèque
(Node.js / Express, architecture en couches).

## Sommaire

| Document                               | Contenu                                 |
| -------------------------------------- | --------------------------------------- |
| [Domaine auth](auth/README.md)         | Inscription, validation, sécurité.      |
| [Erreurs auth](auth/errors.md)         | Codes d'erreur propres au domaine auth. |
| [Changelog](CHANGELOG.md)              | Historique des versions.                |
| [Architecture](../src/ARCHITECTURE.md) | Couches et sens des dépendances.        |

Chaque domaine implémenté possède son dossier (`auth/`, puis `books/`,
`members/`, `loans/`) avec ses propres fichiers. Les domaines non implémentés ne
sont pas documentés.

## Vue d'ensemble

- **Base URL** : `http://localhost:3000`
- **Préfixe API** : `/api/v1`
- **Health check** : `GET /` → `API is running`
- **Format** : JSON (UTF-8), `camelCase`, dates ISO 8601, identifiants UUID.

## Réponses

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
> `{ code, timestamp, path, stack }`.

## Erreurs partagées

| Code                      | HTTP  | Description                  |
| ------------------------- | ----- | ---------------------------- |
| `SERVER_ERROR`            | `500` | Erreur serveur interne.      |
| `VALIDATION_ERROR`        | `400` | Données invalides.           |
| `INVALID_FORMAT`          | `400` | Format de valeur invalide.   |
| `ROUTE_NOT_FOUND`         | `404` | Aucune route correspondante. |
| `RESOURCE_NOT_FOUND`      | `404` | Ressource introuvable.       |
| `RESOURCE_ALREADY_EXISTS` | `409` | Ressource déjà existante.    |
| `UNAUTHORIZED`            | `401` | Non authentifié.             |
| `FORBIDDEN`               | `403` | Accès interdit.              |

Les codes propres à un domaine sont documentés dans `<domaine>/errors.md`.

## Utilisateurs

L'API est destinée au **personnel** de la bibliothèque (modèle `User`, rôles
`ADMIN` / `LIBRARIAN`). Les membres (modèle `Member`) sont des données gérées,
pas des comptes connectés.

## Démarrage rapide

```bash
cp .env.example .env      # DATABASE_URL + JWT_SECRET (>= 32 caractères)
docker compose up -d      # PostgreSQL local (optionnel)
npm install
npm run db:migrate
npm run dev               # http://localhost:3000
```

## Statut

| Fonctionnalité                                   | État       |
| ------------------------------------------------ | ---------- |
| Inscription (`POST /api/v1/auth/register`)       | Implémenté |
| Schéma métier (`User`, `Member`, `Book`, `Loan`) | Implémenté |
| Connexion, session, vérification d'email         | À venir    |
| CRUD livres, membres, prêts                      | À venir    |

La feuille de route est tenue dans le [changelog](CHANGELOG.md).
