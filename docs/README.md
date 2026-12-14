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

- 📐 [**ARCHITECTURE.md**](./architecture/ARCHITECTURE.md) - Architecture en couches (dépendances, barrels, conventions)
- 🔐 [**auth/**](./domains/auth/README.md) - Domaine d'authentification et inscription du personnel
- 📝 [**CHANGELOG.md**](./CHANGELOG.md) - Historique des versions

### **Guides universels**

- ⚠️ [**Gestion des erreurs**](./guides/errors.md) - Guide générique : `AppError`, codes, normalisation, réponse HTTP
- 🎨 [**Intégration Prettier**](./guides/prettier.md) - Guide générique : configuration, scripts, hook pre-commit
- ✅ [**Validation des données**](./guides/validation.md) - Guide générique de validation avec Joi
- ✉️ [**Intégration Email**](./guides/email.md) - Guide générique (architecture SRP, indépendance fournisseur)

### **Implémentation (ce projet)**

- 🛠️ [**Erreurs (projet)**](./implementation/errors.md) - Codes, fabriques et normalisation dans le dépôt
- 🛠️ [**Prettier (projet)**](./implementation/prettier.md) - Configuration `.prettierrc`, husky et lint-staged
- ✅ [**Validation (projet)**](./implementation/validation.md) - Schémas Joi, routes et tests spécifiques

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
- **Guides universels :** 4 (erreurs, tooling, validation, email)
- **Notes d'implémentation :** 3 (erreurs, tooling, validation)
- **Version actuelle :** 0.1.0 (inscription — 6 décembre 2026)

---

## 🔗 Liens Utiles

- [Documentation Auth](./domains/auth/README.md)
- [Architecture](./architecture/ARCHITECTURE.md)
- [Conventions](./reference/conventions.md)
- [Erreurs partagées](./reference/errors.md)
- [Guides universels](./guides/errors.md)
- [Notes d'implémentation](./implementation/errors.md)
- [Changelog](./CHANGELOG.md)

---

**Dernière mise à jour** : 14 décembre 2026
**Version** : 0.1.0
