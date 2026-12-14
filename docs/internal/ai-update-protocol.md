# 🤖 Protocole de mise à jour de la documentation

À lire avant de documenter une nouvelle route ou de modifier l'API existante.

---

## 🌿 Workflow Git (agent IA)

Si le dépôt est sur la branche `develop` et qu'une tâche doit être réalisée, l'agent IA ne travaille **jamais directement sur `develop`** :

1. Créer une branche depuis `develop` (ex. `feat/…`, `fix/…`, `docs/…`, `chore/…`, avec un nom court et descriptif de la tâche).
2. Effectuer la tâche sur cette branche.
3. Créer **un commit par tâche réalisée** (messages conventionnels de type `type(scope): description`), sans mélanger plusieurs tâches dans un même commit.
4. Vérifier le formatage et relancer les tests avant de committer.
5. **Pousser** la branche sur le remote (avec `-u` à la première publication) une fois les commits de la tâche effectués.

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
- [ ] Mettre à jour `docs/architecture/ARCHITECTURE.md` si les conventions changent.
- [ ] Mettre à jour `docs/implementation/errors.md` si un domaine, un code ou une fabrique d'erreur est ajouté.
- [ ] Mettre à jour `docs/implementation/prettier.md` si la configuration Prettier, les scripts ou le hook changent.
- [ ] Mettre à jour `docs/implementation/validation.md` si un validator ou une convention de validation change.
- [ ] Vérifier que seules les fonctionnalités **implémentées** sont documentées.
- [ ] Si le travail a démarré sur `develop` : créer une branche depuis `develop`, effectuer un commit par tâche réalisée, puis pousser la branche.

---

## 📂 Règle d'organisation

- `docs/architecture/` : architecture en couches, barrels et sens des dépendances.
- `docs/reference/` : ressources transverses destinées au consommateur de l'API (conventions, contrat d'erreur, codes partagés).
- `docs/guides/` : guides techniques universels et indépendants du projet (erreurs, tooling, validation, email).
- `docs/implementation/` : notes d'implémentation propres à la configuration de ce projet (erreurs, Prettier, validation).
- `docs/domains/<domaine>/` : documentation métier par domaine.
- `docs/internal/` : documentation interne et processus (protocole IA).
- `docs/CHANGELOG.md` : historique global des versions.

> Distinction : `docs/reference/errors.md` décrit le **contrat exposé au client** ; `docs/implementation/errors.md` décrit l'**architecture interne** du code d'erreur. Les deux doivent rester cohérents.

---

**Dernière mise à jour** : 14 décembre 2026
