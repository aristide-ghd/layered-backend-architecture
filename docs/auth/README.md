# 🔐 Domaine — Auth

Inscription et authentification du personnel de la bibliothèque (modèle `User`).

---

## 📌 Endpoint

| Méthode | Chemin                  | Description                   |
| ------- | ----------------------- | ----------------------------- |
| `POST`  | `/api/v1/auth/register` | Inscription d'un utilisateur. |

> La connexion et la gestion de session ne sont pas encore implémentées.

---

## 📥 POST /api/v1/auth/register

### Corps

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

### ✅ Réponse `201`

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

### ❌ Erreurs

| HTTP  | Code                   | Cas                 |
| ----- | ---------------------- | ------------------- |
| `400` | `VALIDATION_ERROR`     | Corps invalide.     |
| `409` | `EMAIL_ALREADY_EXISTS` | Email déjà utilisé. |

Détail : [errors.md](./errors.md).

---

## 🔄 Traitement

```text
route → validator → controller → service → helper → rule → repository → Prisma
```

1. **validator** valide la forme (`name`, `email`, `password`).
2. **controller** lit le corps et appelle le service.
3. **service** enchaîne préparation et création.
4. **helper** vérifie l'email, hache le mot de passe et assemble le payload.
5. **rule** lève `EMAIL_ALREADY_EXISTS` si l'email est pris.
6. **repository** crée l'utilisateur via Prisma avec la projection publique.

---

## 🛡️ Règles et sécurité

- Mot de passe haché avec **argon2** (`passwordHash`), jamais renvoyé.
- Rôle `LIBRARIAN` par défaut, non modifiable à l'inscription.
- Email unique : contrainte `@unique` + règle applicative.
- Réponse basée sur `USER_PUBLIC_VIEW` (sans `passwordHash`).

---

**[← Retour à l'index](../README.md)** · **Dernière mise à jour** : 6 décembre 2026
