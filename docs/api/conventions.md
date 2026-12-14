# 📐 Conventions — API

[← Index global](../README.md)

---

## Base

- **Base URL** : `http://localhost:3000`
- **Préfixe API** : `/api/v1`
- **Health check** : `GET /` → `API is running`
- **Contenu** : `application/json` (UTF-8)

---

## Nommage et formats

| Élément      | Convention                               |
| ------------ | ---------------------------------------- |
| Champs JSON  | `camelCase`                              |
| Dates        | ISO 8601 (`2026-12-06T12:00:00.000Z`)    |
| Identifiants | UUID                                     |
| Montants     | décimaux (Prisma `Decimal`, 2 décimales) |

---

## Headers

| Header        | Requis | Description                                          |
| ------------- | ------ | ---------------------------------------------------- |
| Content-Type  | non    | `application/json` pour les corps JSON               |
| Authorization | non    | `Bearer <token>` pour les routes protégées (à venir) |

---

## Réponse de succès

Enveloppe commune à toutes les réponses réussies :

```json
{
  "success": true,
  "statusCode": 201,
  "message": "Utilisateur créé avec succès.",
  "data": {}
}
```

Les erreurs sont décrites dans [errors.md](../errors/reference-erreurs.md).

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

## 🔗 Liens Utiles

- [Erreurs](../errors/reference-erreurs.md)
- [Index global](../README.md)
- [Changelog](../../CHANGELOG.md)

---

**Dernière mise à jour** : 6 décembre 2026
