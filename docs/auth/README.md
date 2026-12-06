# 🔐 Documentation — Domaine Auth

Inscription et authentification du personnel de la bibliothèque (modèle `User`).

---

## 📚 Table des Matières

### **Guides**

- 📐 [**ARCHITECTURE.md**](../../src/ARCHITECTURE.md) - Architecture en couches
- 📝 [**CHANGELOG.md**](../CHANGELOG.md) - Historique global des versions

### **API**

- 🔐 [**01-authentication.md**](./api/01-authentication.md) - Inscription (`POST /api/v1/auth/register`, 1 endpoint)
- 📚 [**99-annexes.md**](./api/99-annexes.md) - Codes HTTP, format d'erreurs, headers

---

## 🎯 Vue d'ensemble

- **Modèle** : `User` — personnel de la bibliothèque (`ADMIN`, `LIBRARIAN`).
- **Endpoint implémenté** : `POST /api/v1/auth/register`.
- **Sécurité** : mot de passe haché avec **argon2**, projection publique sans `passwordHash`.
- **À venir** : connexion, session JWT, vérification d'email.

---

## 📊 Statistiques

- **Endpoints :** 1
- **Version :** 0.1.0

---

## 🔗 Liens Utiles

- [Index global](../README.md)
- [Documentation de l'endpoint](./api/01-authentication.md)
- [Annexes du domaine](./api/99-annexes.md)

---

**Dernière mise à jour** : 6 décembre 2026
