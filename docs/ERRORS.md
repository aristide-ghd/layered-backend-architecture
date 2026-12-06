# Erreurs

## Format

Toutes les erreurs renvoient le même enveloppe JSON :

```json
{
    "success": false,
    "statusCode": 400,
    "message": "message lisible",
    "data": null
}
```

En développement (`NODE_ENV=development`), un champ `debug` s'ajoute :

```json
{
    "debug": {
        "code": "VALIDATION_ERROR",
        "timestamp": "2026-12-06T12:00:00.000Z",
        "path": "/api/v1/auth/register",
        "stack": "..."
    }
}
```

## Codes d'erreur

### Communs

| Code                      | HTTP  | Description                              |
| ------------------------- | ----- | ---------------------------------------- |
| `SERVER_ERROR`            | `500` | Erreur serveur interne.                  |
| `ROUTE_NOT_FOUND`         | `404` | Aucune route ne correspond à la requête. |
| `VALIDATION_ERROR`        | `400` | Données invalides.                       |
| `INVALID_FORMAT`          | `400` | Format de valeur invalide.               |
| `RESOURCE_NOT_FOUND`      | `404` | Ressource introuvable.                   |
| `RESOURCE_ALREADY_EXISTS` | `409` | Ressource déjà existante.                |
| `UNAUTHORIZED`            | `401` | Non authentifié.                         |
| `FORBIDDEN`               | `403` | Accès interdit.                          |

### Authentification

| Code                   | HTTP  | Description                         |
| ---------------------- | ----- | ----------------------------------- |
| `EMAIL_ALREADY_EXISTS` | `409` | Email déjà utilisé à l'inscription. |

## Traduction des erreurs techniques

Le middleware `errorNormalizer` convertit les erreurs techniques avant la
réponse HTTP :

| Origine | Condition             | Code applicatif           | HTTP  |
| ------- | --------------------- | ------------------------- | ----- |
| Prisma  | `P2002` (unicité)     | `RESOURCE_ALREADY_EXISTS` | `409` |
| Prisma  | `P2025` (introuvable) | `RESOURCE_NOT_FOUND`      | `404` |
| Prisma  | `P2003` (référence)   | `VALIDATION_ERROR`        | `400` |
| JWT     | `JsonWebTokenError`   | `UNAUTHORIZED`            | `401` |
| JWT     | `TokenExpiredError`   | `UNAUTHORIZED`            | `401` |

## Comportement

- Les couches métier **lèvent** des erreurs (`AppError`) ; elles ne construisent
  jamais de réponse HTTP.
- Seul le middleware `errorHandler` traduit une erreur en réponse.
- Les erreurs inattendues (non opérationnelles) sont journalisées en développement.
