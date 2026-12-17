# 📚 Annexes — Auth

[← Retour à l'authentification](./01-authentication.md) | [Index du domaine](./README.md)

---

## Codes d'erreur du domaine

| Code                   | HTTP  | Cas                                 |
| ---------------------- | ----- | ----------------------------------- |
| `EMAIL_ALREADY_EXISTS` | `409` | Email déjà utilisé à l'inscription. |

---

## Codes partagés rencontrés

| Code               | HTTP  | Cas                                  |
| ------------------ | ----- | ------------------------------------ |
| `VALIDATION_ERROR` | `400` | Corps invalide sur `POST /register`. |

L'enveloppe, les codes partagés et les traductions Prisma/JWT sont décrits dans
la [référence des erreurs](../../errors/reference-erreurs.md).

---

## Headers et conventions

Voir les [conventions de l'API](../../api/conventions.md).

---

## 🔗 Liens Utiles

- [Authentification](./01-authentication.md)
- [Index du domaine](./README.md)
- [Référence des erreurs](../../errors/reference-erreurs.md)
- [Conventions](../../api/conventions.md)

---

**Dernière mise à jour** : 17 décembre 2026
