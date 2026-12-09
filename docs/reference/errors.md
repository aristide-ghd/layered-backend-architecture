# ⚠️ Erreurs — Référence

[← Index global](../README.md)

---

## Format

Enveloppe commune à toutes les erreurs :

```json
{
    "success": false,
    "statusCode": 400,
    "message": "message lisible",
    "data": null
}
```

En développement (`NODE_ENV=development`), une clé `debug` est ajoutée :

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

---

## Codes partagés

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
| `TOO_MANY_REQUESTS`       | `429` | Trop de requêtes.            |

> Les codes propres à un domaine sont documentés dans
> `docs/<domaine>/api/99-annexes.md`.

---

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

---

## Comportement

- Les couches métier **lèvent** des erreurs (`AppError`) ; elles ne construisent
  jamais de réponse HTTP.
- Seul le middleware `errorHandler` traduit une erreur en réponse.
- Les erreurs inattendues sont journalisées en développement.
- En production, le message des erreurs non opérationnelles est remplacé par
  « Erreur serveur interne. » afin de ne pas divulguer de détails techniques.

---

## 🔗 Liens Utiles

- [Conventions](./conventions.md)
- [Index global](../README.md)

---

**Dernière mise à jour** : 9 décembre 2026
