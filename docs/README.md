# Documentation — API Bibliothèque

Documentation de l'API de gestion de prêts de bibliothèque
(Node.js / Express, architecture en couches).

## Sommaire

| Document                               | Contenu                                             |
| -------------------------------------- | --------------------------------------------------- |
| [API](API.md)                          | Conventions HTTP, format des réponses, endpoints.   |
| [Authentification](AUTH.md)            | Inscription, hash des mots de passe, stratégie JWT. |
| [Domaine](DOMAIN.md)                   | Entités, enums, relations et règles métier.         |
| [Erreurs](ERRORS.md)                   | Format d'erreur, codes et traductions Prisma/JWT.   |
| [Changelog](CHANGELOG.md)              | Historique des versions.                            |
| [Architecture](../src/ARCHITECTURE.md) | Couches et sens des dépendances (document source).  |

## Vue d'ensemble

- **Base URL** : `http://localhost:3000`
- **Préfixe API** : `/api/v1`
- **Health check** : `GET /` → `API is running`
- **Format** : JSON (UTF-8)
- **Identifiants** : UUID générés par la base

## Stack

| Domaine         | Technologie      |
| --------------- | ---------------- |
| Runtime         | Node.js >= 22    |
| Framework       | Express 5        |
| Base de données | PostgreSQL       |
| ORM             | Prisma 7         |
| Validation      | Joi              |
| Auth            | JWT + argon2     |
| Tests           | Jest + Supertest |

## Démarrage rapide

```bash
cp .env.example .env      # DATABASE_URL + JWT_SECRET (>= 32 caractères)
docker compose up -d      # PostgreSQL local (optionnel)
npm install
npm run db:migrate
npm run dev               # http://localhost:3000
```

## Statut d'implémentation

| Fonctionnalité                                   | État       |
| ------------------------------------------------ | ---------- |
| Inscription (`POST /api/v1/auth/register`)       | Implémenté |
| Schéma métier (`User`, `Member`, `Book`, `Loan`) | Implémenté |
| Connexion, session, vérification d'email         | À venir    |
| CRUD livres, membres, prêts                      | À venir    |

> La documentation ne couvre que les fonctionnalités implémentées. La feuille de
> route est tenue dans le [changelog](CHANGELOG.md).
