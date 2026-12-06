<!--
  [CONVENTION DOCUMENTATION]
  Un dossier par domaine sous docs/. Documenter uniquement l'API implémentée.
  Enveloppe et codes partagés dans ce README ; codes du domaine dans <domaine>/errors.md.
-->

# 📚 Documentation — API Bibliothèque

Bienvenue dans la documentation du projet **layered-backend-architecture**.

---

## 🎯 Vue d'ensemble

API de gestion de prêts de bibliothèque construite avec Node.js / Express et une
architecture en couches.

- **🌐 API** : `/api/v1`, réponses JSON, identifiants UUID.
- **🔐 Authentification** : inscription du personnel (session JWT à venir).
- **📦 Domaines** : `auth` (implémenté), `books`, `members`, `loans` (à venir).

> **Règle de documentation** : chaque domaine possède son dossier sous `docs/`
> et ne documente que son API et ses erreurs propres. Les conventions communes
> (enveloppe de réponse, codes partagés) restent dans ce README.

---

## 📖 Documentation par domaine

### 🔐 [Auth](./auth/README.md)

Inscription du personnel de la bibliothèque.

**Endpoint** : `POST /api/v1/auth/register`

**Sections** :

- [Inscription](./auth/README.md)
- [Erreurs du domaine](./auth/errors.md)

**[→ Accéder à la documentation Auth](./auth/README.md)**

---

## 📂 Structure de la documentation

```text
docs/
├── README.md          ← Vous êtes ici
├── CHANGELOG.md       (Historique des versions)
└── auth/
    ├── README.md      (Inscription, règles, sécurité)
    └── errors.md      (Codes d'erreur du domaine)
```

> Les dossiers `books/`, `members/` et `loans/` seront ajoutés avec leurs
> fonctionnalités.

---

## 📐 Conventions

- **Base URL** : `http://localhost:3000`
- **Préfixe API** : `/api/v1`
- **Health check** : `GET /` → `API is running`
- **Format** : JSON (UTF-8), `camelCase`, dates ISO 8601, identifiants UUID.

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

## 🧾 Erreurs partagées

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

---

## 👥 Utilisateurs

L'API est destinée au **personnel** de la bibliothèque (modèle `User`, rôles
`ADMIN` / `LIBRARIAN`). Les membres (modèle `Member`) sont des données gérées,
pas des comptes connectés.

---

## 🚀 Démarrage rapide

```bash
cp .env.example .env      # DATABASE_URL + JWT_SECRET (>= 32 caractères)
docker compose up -d      # PostgreSQL local (optionnel)
npm install
npm run db:migrate
npm run dev               # http://localhost:3000
```

---

## 📈 Statistiques

- **1 endpoint** documenté (inscription)
- **1 domaine** actif (`auth`)
- **Version** : 0.1.0 (inscription — 6 décembre 2026)

---

## 📋 Statut

| Fonctionnalité                                   | État       |
| ------------------------------------------------ | ---------- |
| Inscription (`POST /api/v1/auth/register`)       | Implémenté |
| Schéma métier (`User`, `Member`, `Book`, `Loan`) | Implémenté |
| Connexion, session, vérification d'email         | À venir    |
| CRUD livres, membres, prêts                      | À venir    |

La feuille de route est tenue dans le [CHANGELOG](./CHANGELOG.md).

---

**Dernière mise à jour** : 6 décembre 2026
