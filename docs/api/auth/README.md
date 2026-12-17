# 🔐 Documentation — Domaine Auth

Inscription et authentification du personnel de la bibliothèque (modèle `User`).

---

## 📚 Table des Matières

### **Guides**

- 🚀 [**GUIDE.md**](./GUIDE.md) - Démarrage, exemples curl, tests
- 📐 [**architecture-projet.md**](../../architecture/architecture-projet.md) - Architecture en couches
- 📝 [**CHANGELOG.md**](../../../CHANGELOG.md) - Historique global des versions

### **API**

- 🔐 [**01-authentication.md**](./01-authentication.md) - Inscription (`POST /api/v1/auth/register`, 1 endpoint)
- 📚 [**99-annexes.md**](./99-annexes.md) - Erreurs propres au domaine

### **Référence**

- 📐 [**Conventions**](../../api/conventions.md) - Base URL, headers, formats
- ⚠️ [**Erreurs partagées**](../../errors/reference-erreurs.md) - Enveloppe et codes communs

---

## 🎯 Vue d'ensemble

- **Modèle** : `User` — personnel de la bibliothèque (`ADMIN`, `LIBRARIAN`).
- **Endpoint implémenté** : `POST /api/v1/auth/register`.
- **Sécurité** : mot de passe haché avec **argon2**, projection publique sans `passwordHash`.
- **Vérification email** : un code OTP `EMAIL_VERIFICATION` est généré, haché et envoyé par email à l'inscription ; l'endpoint de vérification reste à venir.
- **À venir** : connexion, session JWT, endpoint de vérification d'email.

---

## 📊 Statistiques

- **Endpoints :** 1
- **Version :** 0.1.0

---

## 🔗 Liens Utiles

- [Index global](../../README.md)
- [Guide du domaine](./GUIDE.md)
- [Documentation de l'endpoint](./01-authentication.md)
- [Annexes du domaine](./99-annexes.md)
- [Conventions](../../api/conventions.md)
- [Erreurs partagées](../../errors/reference-erreurs.md)

---

**Dernière mise à jour** : 17 décembre 2026
