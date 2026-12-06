# 🤖 Protocole de mise à jour de la documentation

À lire avant de documenter une nouvelle route ou de modifier l'API existante.

---

## ✅ Checklist

Pour chaque nouvel endpoint ou modification de contrat :

- [ ] Documenter l'endpoint dans `docs/domains/<domaine>/api/NN-<section>.md`.
- [ ] Mettre à jour les erreurs du domaine dans `docs/domains/<domaine>/api/99-annexes.md`.
- [ ] Mettre à jour les codes partagés dans `docs/reference/errors.md` si nécessaire.
- [ ] Mettre à jour les conventions dans `docs/reference/conventions.md` si nécessaire.
- [ ] Mettre à jour les exemples dans `docs/domains/<domaine>/GUIDE.md`.
- [ ] Mettre à jour la table des matières et les statistiques de `docs/domains/<domaine>/README.md`.
- [ ] Mettre à jour la table des matières, les statistiques et la date de `docs/README.md`.
- [ ] Ajouter une entrée dans `docs/CHANGELOG.md`.
- [ ] Mettre à jour `src/ARCHITECTURE.md` si les conventions changent.
- [ ] Vérifier que seules les fonctionnalités **implémentées** sont documentées.

---

## 📂 Règle d'organisation

- `docs/reference/` : ressources transverses (conventions, erreurs partagées).
- Les domaines métier : `docs/domains/<domaine>/`.
- Un guide par domaine : `docs/domains/<domaine>/GUIDE.md`.
- Un fichier par section d'API : `docs/domains/<domaine>/api/NN-<section>.md`.
- Les annexes du domaine (erreurs propres) : `docs/domains/<domaine>/api/99-annexes.md`.
- Le changelog reste global : `docs/CHANGELOG.md`.

---

**Dernière mise à jour** : 6 décembre 2026
