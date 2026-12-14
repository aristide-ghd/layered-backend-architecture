# 📝 Changelog — API Bibliothèque

**Date** : 6 décembre 2026

Toutes les évolutions notables du projet sont documentées ici.

Format basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et
versionnement sémantique ([SemVer](https://semver.org/lang/fr/)).

---

## Derniers ajouts (Décembre 2026)

### 📂 Réorganisation des dossiers de documentation (14 décembre 2026)

- Recréation des dossiers thématiques `docs/email/`, `docs/errors/`,
  `docs/tooling/` et `docs/validation/` (guides génériques + notes
  d'implémentation du projet), à la place des dossiers plats `docs/guides/`
  et `docs/implementation/`.
- Renommage de `docs/architecture/ARCHITECTURE.md` en
  `docs/architecture/architecture-projet.md`.
- Dossier `docs/api/` dédié à la documentation API organisée par domaine
  (`docs/api/<domaine>/` : index, guide, sections `NN-*.md` et annexes),
  en remplacement de l'ancien dossier `docs/domains/`.
- Suppression du dossier `docs/reference/` : les conventions sont déplacées
  dans `docs/api/conventions.md` et le contrat d'erreur dans
  `docs/errors/reference-erreurs.md`.
- Déplacement du changelog de `docs/CHANGELOG.md` vers `CHANGELOG.md` à la
  racine du dépôt (à côté du `README.md` racine).
- Mise à jour de l'index, des liens croisés et du protocole IA.

### 🛠️ Documentation transverse et outillage (14 décembre 2026)

**A. Documentation**

- Ajout des guides transverses : gestion centralisée des erreurs, intégration
  Prettier, validation des données.
- Ajout des notes d'implémentation propres au projet : erreurs et Prettier.
- Ajout du guide générique d'intégration email (aucune implémentation email
  dans le projet à ce jour).
- Mise à jour de l'index `docs/README.md` et du protocole
  `docs/internal/ai-update-protocol.md`.

**B. Outillage**

- Configuration Prettier alignée sur le standard des projets : `printWidth`
  120, overrides JSON/MD/YAML/CFF.
- Ajout de `.editorconfig` pour aligner les éditeurs.
- Ajout de **husky** + **lint-staged** : formatage automatique des fichiers
  stagés avant chaque commit.
- Scripts `format` et `format:check` étendus à tout le dépôt, ajout de
  `prepare` pour initialiser husky.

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
  (`docs/internal/ai-update-protocol.md`).

---

## 🗺️ À venir

- Connexion (`POST /auth/login`), refresh et logout (JWT).
- Vérification d'email par code.
- CRUD livres et membres.
- Prêts : emprunt, retour, retards et amendes.

---

**Dernière mise à jour** : 6 décembre 2026
**Version** : 0.1.0
