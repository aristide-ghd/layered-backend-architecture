<!--
  [PROTOCOLE IA]
  Avant de documenter une nouvelle route ou de modifier l'API, lire
  `docs/internal/AI_UPDATE_PROTOCOL.md` et cocher la liste des fichiers à mettre à jour.
-->

# 📚 Documentation — API Bibliothèque

Documentation complète de l'API de gestion de prêts de bibliothèque
(Node.js / Express, architecture en couches).

---

## 📚 Table des Matières

### **Architecture & Guides**

- 📐 [**ARCHITECTURE.md**](../src/ARCHITECTURE.md) - Architecture en couches (dépendances, barrels, conventions)
- 📝 [**CHANGELOG.md**](./CHANGELOG.md) - Historique des versions

### **Référence**

- 📐 [**conventions.md**](./reference/conventions.md) - Base URL, headers, formats, codes HTTP
- ⚠️ [**errors.md**](./reference/errors.md) - Enveloppe et codes d'erreur partagés

### **Domaines** (1 domaine)

- 🔐 [**auth/**](./domains/auth/README.md) - Inscription du personnel
    - [**GUIDE.md**](./domains/auth/GUIDE.md) - Démarrage et exemples
    - [**01-authentication.md**](./domains/auth/api/01-authentication.md) - `POST /api/v1/auth/register` (1 endpoint)
    - [**99-annexes.md**](./domains/auth/api/99-annexes.md) - Erreurs propres au domaine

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
- **Version actuelle :** 0.1.0 (inscription — 6 décembre 2026)

---

## 🔗 Liens Utiles

- [Documentation Auth](./domains/auth/README.md)
- [Conventions](./reference/conventions.md)
- [Erreurs partagées](./reference/errors.md)
- [Architecture](../src/ARCHITECTURE.md)
- [Changelog](./CHANGELOG.md)

---

**Dernière mise à jour** : 6 décembre 2026
**Version** : 0.1.0
