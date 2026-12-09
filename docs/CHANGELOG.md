# 📝 Changelog — API Bibliothèque

**Date** : 6 décembre 2026

Toutes les évolutions notables du projet sont documentées ici.

Format basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et
versionnement sémantique ([SemVer](https://semver.org/lang/fr/)).

---

## Derniers ajouts (Décembre 2026)

### ✅ Inscription du personnel (v0.1.0)

**A. Endpoint**

- `POST /api/v1/auth/register` — création d'un compte `User`.
- Validation Joi : `name` (2–100), `email` (normalisé), `password` (min 8).
- Réponse `201` avec projection publique (sans `passwordHash`).

**B. Sécurité**

- Hash **argon2** (`password.util.js`).
- Unicité de l'email (contrainte `@unique` + règle applicative).
- Rôle `LIBRARIAN` par défaut.

**C. Architecture**

- Socle en couches : routes, middlewares, controllers, services, repositories,
  rules, helpers, builders, validators, views.
- Barrels par couche ; imports via les barrels.
- Configuration validée avec Joi ; gestion centralisée des erreurs.
- Prettier pour le formatage.

**D. Documentation**

- Index global, référence transverse (`docs/reference/`) et documentation par
  domaine (`docs/domains/auth/`).
- Référence endpoint et annexes (`01-authentication.md`, `99-annexes.md`).
- Guide de démarrage (`GUIDE.md`) et protocole de mise à jour
  (`docs/internal/AI_UPDATE_PROTOCOL.md`).

### 🔒 Durcissement sécurité (post v0.1.0)

- Rate limiting sur les routes d'authentification (20 req / 15 min / IP → `429`).
- Masquage des détails des erreurs non opérationnelles en production.
- Tests des en-têtes Helmet, du CORS et du `429`.

---

## 🗺️ À venir

- Connexion (`POST /auth/login`), refresh et logout (JWT).
- Vérification d'email par code.
- CRUD livres et membres.
- Prêts : emprunt, retour, retards et amendes.

---

**Dernière mise à jour** : 9 décembre 2026
**Version** : 0.1.0
