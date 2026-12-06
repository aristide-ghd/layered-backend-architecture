# 📚 Annexes — Auth

[← Retour à l'authentification](./01-authentication.md) | [Index du domaine](../README.md)

---

## Codes HTTP

| Code | Signification         |
| ---- | --------------------- |
| 200  | OK                    |
| 201  | Created               |
| 204  | No Content            |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 409  | Conflict              |
| 422  | Unprocessable Entity  |
| 429  | Too Many Requests     |
| 500  | Internal Server Error |

---

## Format des réponses

### ✅ Succès

```json
{
    "success": true,
    "statusCode": 201,
    "message": "Utilisateur créé avec succès.",
    "data": {}
}
```

### ❌ Erreur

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

---

## Codes d'erreur

### Partagés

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

### Auth

| Code                   | HTTP  | Cas                                 |
| ---------------------- | ----- | ----------------------------------- |
| `EMAIL_ALREADY_EXISTS` | `409` | Email déjà utilisé à l'inscription. |

---

## Headers

| Header        | Requis | Description                            |
| ------------- | ------ | -------------------------------------- |
| Content-Type  | non    | `application/json` pour les corps JSON |
| Authorization | non    | JWT — routes protégées à venir         |

---

## Conventions

- **Base URL** : `http://localhost:3000`
- **Préfixe API** : `/api/v1`
- **Dates** : ISO 8601
- **Identifiants** : UUID
- **Nommage** : `camelCase`

---

## 🔗 Liens Utiles

- [Authentification](./01-authentication.md)
- [Index du domaine](../README.md)
- [Index global](../../README.md)

---

**Dernière mise à jour** : 6 décembre 2026
