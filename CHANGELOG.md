# 📝 Changelog — API Bibliothèque

Toutes les modifications notables de ce projet sont consignées dans ce fichier.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le
versionnage suit [Semantic Versioning](https://semver.org/lang/fr/). Chaque version
publiée est identifiée par un tag Git `vX.Y.Z` et une GitHub Release. Le détail technique
de chaque tâche (fichiers, décisions, vérifications) est décrit dans la Pull Request
correspondante ; ce document présente l'impact par version.

## [Non publié]

### Ajouté

- **[Email]** Intégration email indépendante du fournisseur : configuration `EMAIL_*` validée,
  providers SMTP (Nodemailer) et Brevo (API HTTP), mailer avec fake provider de test, layout et
  template HTML du code de vérification.
- **[Email]** Notifier `notifyEmailVerificationCode` : choix du destinataire, du sujet et du
  template, branché dans l'inscription.
- **[API]** Inscription : génération et persistance d'un code `EMAIL_VERIFICATION` haché avec
  argon2 (TTL `OTP_TTL_MINUTES`), puis envoi du code par email ; réponse `201` inchangée.

### Modifié

- **[Docs]** Protocole IA ([docs/internal/ai-update-protocol.md](docs/internal/ai-update-protocol.md))
  aligné sur celui de `ma_caisse_backend` : workflow Git et intégration locale `develop → staging → main`
  soumise à confirmation, convention de commits, règles du changelog, SemVer et tags, checklist de
  release et règle d'organisation de `docs/`.
- **[Docs]** `CHANGELOG.md` migré au format Keep a Changelog (`[Non publié]`, versions datées,
  liens de comparaison).
- **[Docs]** Index `docs/README.md` : ajout du dossier transverse `internal` dans la table des
  matières et les statistiques ; lien vers le protocole ajouté dans le `README.md` racine.
- **[Docs]** Note d'implémentation email
  ([docs/email/implementation-email-layered-backend.md](docs/email/implementation-email-layered-backend.md))
  et liens depuis les index ; variables `EMAIL_*` documentées dans `.env.example` et
  `.env.test.example` ; documentation auth mise à jour (envoi du code à l'inscription).
- **[Tests]** Suite scindée en projets Jest `unit` (environnement factice sans base ni
  `.env.test`) et `integration` (HTTP + base réelle), scripts `test:unit`,
  `test:unit:watch` et `test:integration`, smoke tests déplacés dans
  `tests/integration/app.routes.test.js` et `tests/README.md` actualisé.
- **[Docs]** Documentation auth et README corrigés (variables `JWT_ACCESS_SECRET` et
  `JWT_REFRESH_SECRET`, dates et état réel du dépôt) ; ajout du guide générique
  d'intégration Jest et de sa note d'implémentation dans `docs/testing/`, avec mise à jour
  des index, de l'architecture et du protocole.

## [0.1.0] - 2026-12-14

### Ajouté

- **[API]** Inscription du personnel : `POST /api/v1/auth/register` — création d'un compte `User`.
- **[Validation]** Validation Joi : `name` (2–100), `email` (normalisé), `password` (min 8).
- **[API]** Réponse `201` avec projection publique (sans `passwordHash`).
- **[Sécurité]** Hash **argon2** (`password.util.js`), unicité de l'email (contrainte `@unique` +
  règle applicative), rôle `LIBRARIAN` par défaut.
- **[Architecture]** Socle en couches : routes, middlewares, controllers, services, repositories,
  rules, helpers, builders, validators, views ; barrels par couche (imports via les barrels) ;
  configuration validée avec Joi ; gestion centralisée des erreurs ; Prettier pour le formatage.
- **[Docs]** Guides transverses : gestion centralisée des erreurs, intégration Prettier, validation
  des données ; notes d'implémentation du projet (erreurs et Prettier) ; guide générique
  d'intégration email.
- **[Docs]** Documentation API par domaine (`docs/api/auth/` : index, `GUIDE.md`, section
  `01-authentication.md` et annexes `99-annexes.md`).
- **[Tooling]** Prettier aligné sur le standard des projets (`printWidth` 120, overrides
  JSON/MD/YAML/CFF), `.editorconfig`, **husky** + **lint-staged** (formatage des fichiers stagés
  avant chaque commit), scripts `format` et `format:check` étendus à tout le dépôt.

### Modifié

- **[Docs]** Réorganisation de la documentation : dossiers thématiques `docs/email/`,
  `docs/errors/`, `docs/tooling/` et `docs/validation/` ; renommage de
  `docs/architecture/ARCHITECTURE.md` en `docs/architecture/architecture-projet.md` ; dossier
  `docs/api/` dédié à la documentation par domaine ; déplacement du changelog à la racine du dépôt
  (`CHANGELOG.md`).

### Supprimé

- **[Docs]** Dossiers `docs/guides/`, `docs/implementation/`, `docs/domains/` et `docs/reference/`
  remplacés par la nouvelle organisation (`docs/api/conventions.md`,
  `docs/errors/reference-erreurs.md`).

[non publié]: https://github.com/aristide-ghd/layered-backend-architecture/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/aristide-ghd/layered-backend-architecture/releases/tag/v0.1.0
