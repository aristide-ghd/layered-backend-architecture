<!--
  [PROTOCOLE IA]
  Avant de documenter une nouvelle route ou de modifier l'API, lire
  `docs/internal/ai-update-protocol.md` et cocher la liste des fichiers à mettre à jour.
-->

# 📚 Documentation — API Bibliothèque

Documentation complète de l'API de gestion de prêts de bibliothèque
(Node.js / Express, architecture en couches).

---

## 📚 Table des Matières

### **Architecture & Domaines**

- 📐 [**architecture-projet.md**](./architecture/architecture-projet.md) - Architecture en couches (dépendances, barrels, conventions)
- 🔐 [**auth/**](./domains/auth/README.md) - Domaine d'authentification et inscription du personnel
- 📝 [**CHANGELOG.md**](./CHANGELOG.md) - Historique des versions

### **API**

- 🌐 [**routes-api.md**](./api/routes-api.md) - Vue d'ensemble des routes implémentées sous `/api/v1`

### **Erreurs**

- ⚠️ [**Guide de gestion des erreurs**](./errors/guide-gestion-erreurs-centralisee.md) - Guide générique : `AppError`, codes, normalisation, réponse HTTP
- 🛠️ [**Implémentation (projet)**](./errors/implementation-erreurs-layered-backend.md) - Codes, fabriques et middlewares dans le dépôt

### **Tooling**

- 🎨 [**Guide Prettier**](./tooling/guide-integration-prettier.md) - Guide générique : configuration, scripts, hook pre-commit
- 🛠️ [**Implémentation (projet)**](./tooling/implementation-prettier-layered-backend.md) - Configuration `.prettierrc`, husky et lint-staged

### **Validation**

- ✅ [**Guide de validation**](./validation/guide-validation.md) - Guide générique de validation avec Joi
- 🛠️ [**Implémentation (projet)**](./validation/validation-donnees.md) - Schémas Joi, routes et tests spécifiques

### **Email**

- ✉️ [**Guide d'intégration email**](./email/guide-integration-email.md) - Guide générique (architecture SRP, indépendance fournisseur)

### **Référence API**

- 📐 [**conventions.md**](./reference/conventions.md) - Base URL, headers, formats, codes HTTP
- ⚠️ [**errors.md**](./reference/errors.md) - Enveloppe et codes d'erreur partagés

---

## 🎯 Vue d'ensemble

API de gestion de prêts de bibliothèque.

- **🌐 Base URL** : `http://localhost:3000`
- **📦 Préfixe API** : `/api/v1`
- **❤️ Health check** : `GET /` → `API is running`
- **👥 Utilisateurs** : personnel de la bibliothèque (`ADMIN`, `LIBRARIAN`)

---

## 📊 Statistiques

- **Total endpoints :** 1
- **Domaines :** 1 (`auth`)
- **Dossiers transverses :** 7 (`api`, `architecture`, `email`, `errors`, `tooling`, `validation`, `reference`)
- **Version actuelle :** 0.1.0 (inscription — 6 décembre 2026)

---

## 🔗 Liens Utiles

- [Documentation Auth](./domains/auth/README.md)
- [API (routes)](./api/routes-api.md)
- [Architecture](./architecture/architecture-projet.md)
- [Conventions](./reference/conventions.md)
- [Erreurs partagées](./reference/errors.md)
- [Gestion des erreurs](./errors/guide-gestion-erreurs-centralisee.md)
- [Validation des données](./validation/validation-donnees.md)
- [Changelog](./CHANGELOG.md)

---

**Dernière mise à jour** : 14 décembre 2026
**Version** : 0.1.0
