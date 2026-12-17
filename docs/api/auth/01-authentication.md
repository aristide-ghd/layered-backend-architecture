# 🔐 Authentification

[← Retour à l'index du domaine](./README.md) | [Annexes →](./99-annexes.md)

---

## Vue d'ensemble

L'inscription crée un compte pour le personnel de la bibliothèque et renvoie
l'utilisateur créé, sans mot de passe.

- **Endpoint** : `POST /api/v1/auth/register`
- **Authentification requise** : non
- **Rôle par défaut** : `LIBRARIAN`

---

## 1.1 Inscription

**POST** `/api/v1/auth/register`

Crée un utilisateur (`User`) pour le personnel.

### Requête

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "motdepasse-solide"
}
```

| Champ    | Type   | Requis | Validation                                 |
| -------- | ------ | ------ | ------------------------------------------ |
| name     | string | ✅     | 2 à 100 caractères                         |
| email    | string | ✅     | email valide, normalisé (trim + minuscule) |
| password | string | ✅     | 8 caractères minimum                       |

### Règles de validation

- `email` est nettoyé et passé en minuscules.
- `password` est haché avec **argon2** ; il n'est jamais stocké en clair.
- `role` n'est pas accepté : la valeur par défaut est `LIBRARIAN`.
- Un seul compte par email (`@unique` + règle applicative).

### Réponse

**✅ 201 Created**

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

| Champ     | Type   | Description                    |
| --------- | ------ | ------------------------------ |
| id        | string | UUID de l'utilisateur          |
| name      | string | nom complet                    |
| email     | string | email normalisé                |
| role      | string | `ADMIN` ou `LIBRARIAN`         |
| createdAt | string | date de création (ISO 8601)    |
| updatedAt | string | date de mise à jour (ISO 8601) |

**❌ Erreurs**

| Code | Message                | Description                                                               |
| ---- | ---------------------- | ------------------------------------------------------------------------- |
| 400  | Validation échouée     | Corps invalide (champ manquant, email mal formé, mot de passe trop court) |
| 409  | `EMAIL_ALREADY_EXISTS` | Email déjà utilisé                                                        |

Détail : [annexes du domaine](./99-annexes.md) · [référence des erreurs](../../errors/reference-erreurs.md).

### Notes

- Le mot de passe (`passwordHash`) n'est jamais renvoyé.
- Un code OTP `EMAIL_VERIFICATION` est généré, haché avec argon2 et stocké dans
  `OtpCode` ; le code en clair est envoyé par email via le notifier de vérification.
- Si l'envoi de l'email échoue, l'échec est journalisé et la création du compte reste
  effective ; le contrat de réponse est inchangé.
- L'inscription ne délivre aucun token : la connexion sera ajoutée ultérieurement.
- La réponse utilise `USER_PUBLIC_VIEW`.

---

## 1.2 Traitement interne

```text
route → validator → controller → service → helper → rule → repository → Prisma
                                             └→ notifier → mailer → provider email
```

1. **validator** valide la forme (`name`, `email`, `password`).
2. **controller** lit le corps et appelle le service.
3. **service** enchaîne préparation, création de l'utilisateur, création du code de
   vérification puis envoi de l'email.
4. **helper** vérifie l'email, hache le mot de passe et assemble le payload ; puis génère,
   hache (argon2) et persiste le code OTP avec son expiration.
5. **rule** lève `EMAIL_ALREADY_EXISTS` si l'email est pris.
6. **repository** crée l'utilisateur puis le code `OtpCode` via Prisma.
7. **notifier** choisit destinataire, sujet et template ; le mailer envoie via le provider
   configuré (`smtp` ou `brevo`).

---

## 🔗 Liens Utiles

- [Index du domaine](./README.md)
- [Guide du domaine](./GUIDE.md)
- [Annexes du domaine](./99-annexes.md)
- [Référence des erreurs](../../errors/reference-erreurs.md)
- [Index global](../../README.md)

---

**Dernière mise à jour** : 17 décembre 2026
