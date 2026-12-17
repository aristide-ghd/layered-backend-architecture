# 🤖 Protocole de mise à jour de la documentation

À lire avant de documenter une nouvelle route ou de modifier l'API existante.

---

## 🌿 Workflow Git (agent IA)

> [!IMPORTANT]
> **Aucune modification n'est jamais faite directement sur `main`, `staging` ou
> `develop`.** Toute tâche passe par une branche dédiée, créée depuis `develop`, puis est
> mergée. Les trois branches permanentes ne reçoivent que des merges.

1. Créer une branche depuis `develop` (ex. `feat/…`, `fix/…`, `docs/…`, `chore/…`, avec un nom court et descriptif de la tâche).
2. Effectuer la tâche sur cette branche.
3. Créer **un commit par tâche réalisée** (messages conventionnels de type `type(scope): description`), sans mélanger plusieurs tâches dans un même commit.
4. Vérifier le formatage et relancer les tests avant de committer.
5. **Pousser** la branche sur le remote (avec `-u` à la première publication) une fois les commits de la tâche effectués.
6. Proposer l'intégration de la branche et **attendre la confirmation explicite** de l'utilisateur avant tout merge (voir la section suivante).
7. Ne jamais merger, supprimer une branche ou créer un tag sans confirmation.

---

## 🔀 Intégration d'une branche et release (confirmation obligatoire)

L'intégration se fait **en local, puis est poussée** : aucun merge dans l'interface GitHub
et aucun outil `gh` ne sont nécessaires. Les branches distantes sont mises à jour par
`git push`.

### Étape 1 — Demander la confirmation d'intégration

L'agent résume la branche (titre, commits, vérifications) puis demande :

> « La branche `<branche>` est poussée. Je déclenche l'intégration locale :
>
> 1. Rebase de `<branche>` sur `develop`, puis merge dans `develop` ;
> 2. Merge de `develop` → `staging` (merge commit) ;
> 3. Merge de `staging` → `main` (merge commit) ;
> 4. Push de `develop`, `staging` et `main` ;
> 5. Suppression de `<branche>` en local et sur le remote.
>
> Je continue ? »

Sans réponse affirmative, l'agent s'arrête et ne merge rien.

### Étape 2 — Intégration locale (après confirmation)

```bash
# 0. Se mettre à jour
git fetch --all --prune
git checkout develop && git pull --ff-only

# 1. Rebaser la branche sur develop, puis l'intégrer (fast-forward)
git checkout <branche>
git rebase develop
git checkout develop
git merge --ff-only <branche>

# 2. develop → staging (merge commit)
git checkout staging && git pull --ff-only
git merge --no-ff develop -m "Merge branch 'develop' into staging"

# 3. staging → main (merge commit)
git checkout main && git pull --ff-only
git merge --no-ff staging -m "Merge branch 'staging' into main"

# 4. Envoyer les trois branches
git push origin develop staging main
```

- Le rebase réécrit les commits de la branche : c'est l'équivalent local de « Rebase and
  merge ». En cas de conflit, s'arrêter et demander une consigne — ne jamais forcer
  (`--force`).
- Les merges vers `staging` et `main` sont volontairement des merge commits (`--no-ff`) pour
  garder la trace de l'intégration.
- Ne jamais committer sur `develop`, `staging` ou `main` : elles ne reçoivent que des
  merges.
- Si le push est refusé (protection de branche, droits insuffisants), s'arrêter, expliquer
  et attendre une consigne.

### Étape 3 — Suppression de la branche

```bash
git branch -D <branche>
git push origin --delete <branche>
git fetch --prune
```

### Étape 4 — Demander la confirmation du tag

Une fois les trois branches poussées, l'agent demande :

> « L'intégration est terminée. Dois-je créer le tag `vX.Y.Z` sur `main` et le pousser ? »

Le tag n'est créé qu'après une réponse affirmative. La version est celle validée dans
`CHANGELOG.md` et `package.json`.

### Étape 5 — Tag et release (après confirmation)

```bash
git checkout main && git pull --ff-only
git tag -a vX.Y.Z -m "Release X.Y.Z"
git push origin vX.Y.Z
```

Puis publier la GitHub Release sur ce **tag existant**, avec la section correspondante du
changelog.

### Étape 6 — Reprendre la suite

Une fois la release publiée, l'agent reprend l'opération suivante demandée par
l'utilisateur (nouvelle tâche, branche suivante, etc.).

---

## 🧾 Convention de commits

Les messages suivent [Conventional Commits](https://www.conventionalcommits.org/fr/) :
`type(scope): description` au présent, en minuscules, sans point final.

| Type       | Usage                                                      |
| ---------- | ---------------------------------------------------------- |
| `feat`     | Nouvelle fonctionnalité exposée (route, domaine).          |
| `fix`      | Correction de bug.                                         |
| `docs`     | Documentation uniquement (`README`, `docs/`, `CHANGELOG`). |
| `refactor` | Réorganisation sans changement de comportement observable. |
| `test`     | Ajout ou correction de tests.                              |
| `chore`    | Outillage, dépendances, configuration, release.            |
| `perf`     | Amélioration de performance.                               |

Exemples : `feat(auth): ajouter la connexion par OTP`,
`fix(sales): corriger le calcul du total`, `chore(release): v2.1.0`.

---

## 📝 Règles du changelog

Le fichier `CHANGELOG.md` suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).
Il décrit **l'impact par version publiée**, pas le détail d'implémentation.

- Pendant une tâche : ajouter une entrée courte sous `## [Non publié]`, dans la même
  branche/PR, avec le préfixe de domaine (`**[API]**`, `**[DB]**`, `**[Docs]**`…) et la
  référence de PR (`(#42)`) quand elle existe.
- Une entrée = un impact lisible par un consommateur de l'API ; **pas** de liste de
  fichiers ni de détail de couches.
- Le détail technique (fichiers touchés, décisions, vérifications) va dans la description
  de PR, pas dans le changelog.
- À la release : déplacer les entrées de `[Non publié]` vers `## [X.Y.Z] - AAAA-MM-JJ`,
  puis rouvrir une section `[Non publié]` vide pour la suite.
- Ne jamais réécrire l'historique d'une version déjà taguée.

### Versionnage (SemVer)

La version de référence est celle de `package.json` ; elle est dupliquée nulle part
ailleurs (ni README, ni `docs/`) pour éviter les dérives.

- **MAJOR** : rupture de contrat (suppression ou changement incompatible d'un endpoint,
  migration de schéma, changement de technologie).
- **MINOR** : ajout compatible (nouveau domaine, nouvelle route, nouveau champ optionnel).
- **PATCH** : correction de bug, sécurité, documentation, outillage.

Une tâche seule ne crée pas de version : elle alimente `[Non publié]` jusqu'à la release.

### Quand créer un tag

- Un tag marque une **version stable sur `main`**, jamais une branche de travail.
- Il est créé à chaque **avancée majeure** : fin d'un module fonctionnel, état testé et
  documenté (généralement une version MINOR), ou correction publiée (PATCH).
- La suppression d'une branche ne perd rien : ses commits sont déjà mergés dans `develop`,
  `staging` et `main`. Un tag par tâche ou par branche n'est donc pas nécessaire.
- Le détail d'une tâche reste dans la Pull Request et le changelog ; le tag sert uniquement
  à figer une version publiable.

---

## 🚀 Checklist de release

1. [ ] Mettre à jour `package.json` avec la nouvelle version.
2. [ ] Déplacer `[Non publié]` vers `## [X.Y.Z] - AAAA-MM-JJ` dans `CHANGELOG.md` et
       rouvrir `[Non publié]`.
3. [ ] Mettre à jour les liens de comparaison en bas du changelog (`vX.Y.Z`).
4. [ ] Vérifier que la documentation reflète l'état réel (`docs/README.md`, statistiques).
5. [ ] Vérifier le formatage (`npm run format:check`) et les tests (`npm test`).
6. [ ] Committer `chore(release): vX.Y.Z`.
7. [ ] Appliquer la section « 🔀 Intégration d'une branche et release » : rebase de la
       branche sur `develop`, merge dans `develop`, puis `develop` → `staging` → `main`,
       push des trois branches, suppression de la branche en local et sur le remote.
8. [ ] Après confirmation, créer le tag annoté sur `main` en local et le pousser :

   ```bash
   git checkout main
   git pull --ff-only
   git tag -a vX.Y.Z -m "Release X.Y.Z"
   git push origin vX.Y.Z
   ```

9. [ ] Sur GitHub, publier la release `vX.Y.Z` en sélectionnant le **tag existant** (ne pas
       laisser GitHub créer un tag léger) et en reprenant la section correspondante du
       changelog.

> Le tag est toujours créé **en local** (annoté, avec message) puis poussé. GitHub ne sert
> qu'à publier la release sur ce tag existant. Les tags et les commits mergés survivent à
> la suppression des branches : l'historique reste consultable même après le ménage.

---

## ✅ Checklist

Pour chaque nouvel endpoint ou modification de contrat :

- [ ] Documenter l'endpoint dans `docs/api/<domaine>/NN-<section>.md`.
- [ ] Mettre à jour les erreurs du domaine dans `docs/api/<domaine>/99-annexes.md`.
- [ ] Mettre à jour les codes partagés dans `docs/errors/reference-erreurs.md` si nécessaire.
- [ ] Mettre à jour les conventions dans `docs/api/conventions.md` si nécessaire.
- [ ] Mettre à jour les exemples dans `docs/api/<domaine>/GUIDE.md`.
- [ ] Mettre à jour la table des matières et les statistiques de `docs/api/<domaine>/README.md`.
- [ ] Mettre à jour la table des matières, les statistiques et la date de `docs/README.md`.
- [ ] Ajouter une entrée dans `CHANGELOG.md`.
- [ ] Mettre à jour `docs/architecture/architecture-projet.md` si les conventions changent.
- [ ] Mettre à jour `docs/errors/implementation-erreurs-layered-backend.md` si un domaine, un code ou une fabrique d'erreur est ajouté.
- [ ] Mettre à jour `docs/tooling/implementation-prettier-layered-backend.md` si la configuration Prettier, les scripts ou le hook changent.
- [ ] Mettre à jour `docs/testing/implementation-jest-layered-backend.md` si la configuration Jest, les scripts, les setups ou la couverture changent.
- [ ] Mettre à jour `docs/validation/validation-donnees.md` si un validator ou une convention de validation change.
- [ ] Mettre à jour `docs/api/README.md` (index des domaines) si un domaine est ajouté.
- [ ] Vérifier que seules les fonctionnalités **implémentées** sont documentées.
- [ ] Si le travail a démarré sur `develop` : créer une branche depuis `develop`, effectuer un commit par tâche réalisée, puis pousser la branche.

---

## 📂 Règle d'organisation

- `docs/architecture/` : architecture en couches, barrels et sens des dépendances.
- `docs/api/` : documentation de l'API organisée par domaine (`docs/api/<domaine>/` : `README.md`, `GUIDE.md`, fichiers `NN-<section>.md` et `99-annexes.md`) et conventions transverses (`conventions.md`).
- `docs/email/` : guide générique d'intégration email (SRP, indépendance du fournisseur).
- `docs/errors/` : guide générique de gestion des erreurs, contrat d'erreur exposé au client (`reference-erreurs.md`) et note d'implémentation propre au projet.
- `docs/tooling/` : outillage et qualité du code (guide Prettier + implémentation du projet).
- `docs/testing/` : architecture des tests et intégration Jest (guide générique + implémentation du projet).
- `docs/validation/` : validation des données avec Joi (guide générique + implémentation du projet).
- `docs/internal/` : documentation interne et processus (protocole IA).
- `CHANGELOG.md` : historique des versions publiées (Keep a Changelog).

> Distinction : `docs/errors/reference-erreurs.md` décrit le **contrat exposé au client** ; `docs/errors/implementation-erreurs-layered-backend.md` décrit l'**architecture interne** du code d'erreur. Les deux doivent rester cohérents.

---

**Dernière mise à jour** : 17 décembre 2026
