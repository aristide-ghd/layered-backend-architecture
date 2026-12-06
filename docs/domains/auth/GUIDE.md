# 🚀 Guide — Auth

[← Index du domaine](./README.md) | [Référence API →](./api/01-authentication.md)

---

## Prérequis

- Node.js >= 22
- Une base PostgreSQL accessible (`DATABASE_URL`)
- `JWT_SECRET` (>= 32 caractères), validé au démarrage

---

## Démarrage

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run dev               # http://localhost:3000
```

---

## Inscrire un utilisateur

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "password": "motdepasse-solide"
  }'
```

**Réponse attendue (`201`)** :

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

---

## Cas d'erreur

| Situation          | Réponse                    |
| ------------------ | -------------------------- |
| Email déjà utilisé | `409 EMAIL_ALREADY_EXISTS` |
| Corps invalide     | `400 VALIDATION_ERROR`     |

Détail : [annexes du domaine](./api/99-annexes.md) et
[référence des erreurs](../../reference/errors.md).

---

## Vérifier sans base

Le chargement de l'application se teste sans PostgreSQL :

```bash
node -e "require('./src/app')"
```

Pour un test de validation complet (`400`), utiliser Supertest :

```js
const request = require('supertest');
const app = require('./src/app');

request(app)
    .post('/api/v1/auth/register')
    .send({ email: 'bad' })
    .then((res) => console.log(res.status)); // 400
```

---

## Étapes suivantes

- Connexion et session JWT (à venir).
- Vérification d'email (à venir).

---

## 🔗 Liens Utiles

- [Index du domaine](./README.md)
- [Référence API](./api/01-authentication.md)
- [Index global](../../README.md)

---

**Dernière mise à jour** : 6 décembre 2026
