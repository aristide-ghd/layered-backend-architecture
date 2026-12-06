# Changelog

Toutes les évolutions notables de ce projet sont documentées ici.

Format basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et
versionnement sémantique ([SemVer](https://semver.org/lang/fr/)).

## [Unreleased]

### 🗺️ À venir

- Connexion (`POST /auth/login`), refresh et logout (JWT).
- Vérification d'email par code (envoi et renvoi).
- CRUD livres et membres.
- Prêts : emprunt, retour, gestion des retards et amendes.

## [0.1.0] - 2026-12-06

### ✨ Ajouté

- Socle d'architecture en couches (routes, middlewares, controllers, services,
  repositories, rules, helpers, builders, validators, views).
- Gestion centralisée de la configuration (validation Joi) et des erreurs.
- Schéma Prisma du domaine bibliothèque (`User`, `Member`, `Book`, `Loan`) et
  migrations initiales.
- Inscription : `POST /api/v1/auth/register`
    - validation Joi, unicité de l'email, hash argon2,
    - projection publique des données (sans `passwordHash`).
- Barrels par couche et documentation de l'architecture.
- Prettier pour le formatage du code.
- Documentation API organisée par domaine dans `docs/` (index, `auth/`,
  changelog).

### 🔧 Modifié

- Un fichier par domaine et par couche (`auth.service.js`, `user.builder.js`, …).
- Les projections de lecture (`views`) sont passées en paramètre aux repositories.
- Les routeurs sont exportés via `module.exports = router`.
