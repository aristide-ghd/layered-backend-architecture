# Intégrer Prettier dans un projet Node.js

Ce guide explique comment intégrer **Prettier** dans un projet Node.js/JavaScript de manière
durable : configuration, scripts, fichiers ignorés, hook pre-commit et vérification en CI.

Il est indépendant du framework, du domaine métier et de l'éditeur utilisé. Les exemples sont en
JavaScript/CommonJS, mais les mêmes principes s'appliquent à un projet TypeScript, React, Vue ou
Node.js.

## 1. Objectif

Prettier est un **formateur de code** : il réécrit automatiquement le code selon un ensemble de
règles fixes. Il ne détecte pas les bugs et ne remplace pas un linter.

Une intégration réussie doit garantir que :

- tous les développeurs produisent un style identique ;
- le formatage ne dépend ni de l'IDE ni de l'habitude personnelle ;
- les fichiers générés ou sensibles ne sont jamais modifiés ;
- le formatage est vérifiable automatiquement avant un commit et en CI ;
- les diffs de code restent lisibles.

## 2. Ce que Prettier fait et ne fait pas

| Prettier fait                                                | Prettier ne fait pas                                |
| ------------------------------------------------------------ | --------------------------------------------------- |
| Indentation, guillemets, points-virgules, retours à la ligne | Vérifier la logique ou les types                    |
| Formatage de JavaScript, JSON, Markdown, HTML, CSS, YAML     | Remplacer ESLint ou un analyseur statique           |
| Application des mêmes règles partout                         | Corriger les variables inutilisées ou les imports   |
| Vérification de conformité avec `--check`                    | Gérer les règles métier ou l'architecture du projet |

> Règle : Prettier s'occupe de la **forme**, ESLint s'occupe des **règles**. Les deux peuvent
> cohabiter, mais leurs responsabilités ne doivent pas être mélangées.

## 3. Architecture de l'intégration

```
projet/
├── .prettierrc              # Règles de formatage
├── .prettierignore          # Fichiers et dossiers exclus
├── .editorconfig            # Règles communes aux éditeurs
├── package.json             # Dépendance, scripts, configuration lint-staged
├── .husky/
│   └── pre-commit           # Hook Git exécuté avant chaque commit
└── src/                     # Code source formaté
```

### Rôle de chaque fichier

| Fichier             | Rôle unique                                                                  |
| ------------------- | ---------------------------------------------------------------------------- |
| `.prettierrc`       | Définir les options de formatage du projet                                   |
| `.prettierignore`   | Exclure les dépendances, fichiers générés, secrets et artefacts              |
| `.editorconfig`     | Aligner les éditeurs sur l'indentation, l'encodage et les fins de ligne      |
| `package.json`      | Déclarer Prettier, les scripts npm et la sélection de fichiers `lint-staged` |
| `.husky/pre-commit` | Lancer le formatage des fichiers stagés avant chaque commit                  |

> Un fichier = une responsabilité. Ne pas mettre les règles de formatage dans le hook, ni les
> fichiers ignorés dans le code applicatif.

## 4. Installer Prettier

```bash
npm install --save-dev prettier
```

Vérifier la version installée :

```bash
npx prettier --version
```

Ajouter Prettier dans `devDependencies`, jamais dans `dependencies` : il ne sert qu'au
développement et à la CI.

## 5. Configurer les règles

Créer `.prettierrc` à la racine du projet :

```json
{
  "singleQuote": true,
  "semi": true,
  "tabWidth": 4,
  "printWidth": 120,
  "trailingComma": "all",
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### Options courantes

| Option          | Valeur possible            | Effet                                                   |
| --------------- | -------------------------- | ------------------------------------------------------- |
| `singleQuote`   | `true` / `false`           | Guillemets simples ou doubles                           |
| `semi`          | `true` / `false`           | Point-virgule en fin d'instruction                      |
| `tabWidth`      | nombre                     | Nombre d'espaces par niveau d'indentation               |
| `printWidth`    | nombre                     | Largeur de ligne visée avant retour à la ligne          |
| `trailingComma` | `"all"`, `"es5"`, `"none"` | Virgules finales dans les objets, tableaux, appels      |
| `arrowParens`   | `"always"` / `"avoid"`     | Parenthèses autour des paramètres de fonctions fléchées |
| `endOfLine`     | `"lf"`, `"crlf"`, `"auto"` | Fins de ligne                                           |
| `useTabs`       | `true` / `false`           | Indentation par tabulations ou espaces                  |

### Variantes par type de fichier

Utiliser `overrides` pour appliquer une indentation différente aux fichiers de configuration ou de
documentation :

```json
{
  "tabWidth": 4,
  "overrides": [
    {
      "files": ["*.json", "*.md", "*.yml", "*.yaml"],
      "options": {
        "tabWidth": 2
      }
    }
  ]
}
```

## 6. Exclure les fichiers non concernés

Créer `.prettierignore` :

```text
# Dépendances
node_modules
package-lock.json
yarn.lock
pnpm-lock.yaml

# Secrets et environnement
.env
.env.*

# Fichiers générés
coverage
dist
build
*.min.js
*.min.css

# Fichiers téléversés ou locaux
uploads
.idea
```

Règles :

- ignorer les dépendances et les lockfiles ;
- ignorer les fichiers générés ou minifiés ;
- ignorer les secrets et les fichiers d'environnement ;
- ne pas ignorer un fichier source sous prétexte qu'il est difficile à formater ;
- documenter chaque exclusion pour éviter les oublis.

## 7. Ajouter des scripts npm

Dans `package.json` :

```json
{
  "scripts": {
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

| Commande               | Usage                                            |
| ---------------------- | ------------------------------------------------ |
| `npm run format`       | Formate tous les fichiers non ignorés            |
| `npm run format:check` | Vérifie la conformité sans modifier les fichiers |

`format:check` est la commande à utiliser en CI et avant une Pull Request.

## 8. Aligner les éditeurs avec `.editorconfig`

Prettier gère le formatage, mais les éditeurs peuvent appliquer leurs propres règles avant lui.
`.editorconfig` réduit ces divergences :

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
indent_style = space
indent_size = 4

[*.{json,yml,yaml,md}]
indent_size = 2
```

`.editorconfig` ne remplace pas `.prettierrc` : il aligne l'éditeur, Prettier reste la référence
pour le formatage final.

## 9. Formater automatiquement avant chaque commit

Le hook pre-commit évite de commiter du code non formaté. L'association recommandée est
**husky + lint-staged**.

### 9.1 Installer les dépendances

```bash
npm install --save-dev husky lint-staged
```

### 9.2 Initialiser husky

```bash
npx husky init
```

Cette commande crée `.husky/pre-commit` et ajoute un script `prepare` :

```json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

Le script `prepare` réinstalle les hooks après un `npm install`.

### 9.3 Configurer lint-staged

Dans `package.json` :

```json
{
  "lint-staged": {
    "*.{js,json,md,html,css}": "prettier --write"
  }
}
```

Après l'initialisation, remplacer le contenu par défaut du hook par :

```bash
npx lint-staged
```

### 9.4 Déroulement d'un commit

```
git commit
    │
    ▼
.husky/pre-commit
    │
    ▼
lint-staged
    │  sélectionne uniquement les fichiers stagés
    ▼
prettier --write
    │  reformate les fichiers concernés
    ▼
re-staging automatique
    │
    ▼
commit créé
```

Si Prettier échoue, le commit est bloqué.

### 9.5 Points d'attention

- `lint-staged` ne traite que les fichiers **stagés** : un fichier modifié mais non ajouté n'est
  pas formaté.
- Les fichiers reformatés sont automatiquement re-ajoutés au commit.
- Le glob de `lint-staged` doit couvrir les extensions réellement formatées.
- Ne pas mettre `prettier --write .` dans le hook : cela formaterait tout le dépôt à chaque commit.
- Sur un dépôt fraîchement cloné, exécuter `npm install` pour installer le hook.

## 10. Intégrer Prettier dans l'IDE

### VS Code

Installer l'extension **Prettier - Code formatter**, puis définir Prettier comme formateur par
défaut :

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

### WebStorm / IntelliJ

Dans **Settings > Languages & Frameworks > Prettier** :

- activer **Automatic Prettier configuration** ;
- activer **Run on save** ;
- préférer la configuration Prettier au style de l'IDE.

Dans **Settings > Tools > Actions on Save**, conserver **Run Prettier** et désactiver
**Reformat code** pour éviter un double formatage.

## 11. Vérifier le formatage en CI

Ajouter une étape qui échoue si le code n'est pas formaté :

```yaml
- name: Vérifier le formatage
  run: npm run format:check
```

Cette étape doit être exécutée après l'installation des dépendances. Elle ne modifie aucun fichier
et échoue avec un code non nul si un fichier n'est pas conforme.

## 12. Workflow d'équipe

1. Chaque développeur installe les dépendances avec `npm install`.
2. L'IDE formate à l'enregistrement, ou le hook formate au commit.
3. Avant une Pull Request, exécuter `npm run format:check`.
4. La CI vérifie le formatage.
5. Un changement de règle de formatage fait l'objet d'un commit dédié.

> Un reformatage massif ne doit pas être mélangé à un changement fonctionnel : cela rend les diffs
> illisibles et complique la revue.

## 13. Première application à un dépôt

1. Installer Prettier en dépendance de développement.
2. Créer `.prettierrc`, `.prettierignore` et éventuellement `.editorconfig`.
3. Ajouter les scripts `format` et `format:check`.
4. Installer et configurer husky + lint-staged.
5. Exécuter `npm run format` une seule fois.
6. Vérifier le résultat avec `npm run format:check`.
7. Commiter ce reformatage dans un commit dédié, séparé des changements fonctionnels.
8. Ajouter la vérification de formatage en CI.

## 14. Dépannage

| Problème                               | Cause probable                                                | Solution                                                     |
| -------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| Le hook ne se lance pas                | Husky n'est pas initialisé                                    | Relancer `npm install`, vérifier `git config core.hooksPath` |
| Le hook est ignoré                     | Fichier non exécutable                                        | `chmod +x .husky/pre-commit`                                 |
| Les fins de ligne changent sur Windows | `endOfLine` ou configuration Git incohérente                  | Garder `endOfLine: "lf"` et vérifier `core.autocrlf`         |
| Un fichier n'est pas formaté           | Il est dans `.prettierignore` ou absent du glob `lint-staged` | Vérifier les deux configurations                             |
| Prettier et l'IDE se contredisent      | L'IDE utilise son propre formateur                            | Définir Prettier comme formateur par défaut                  |
| La CI échoue sur `format:check`        | Du code non formaté a été commité                             | Exécuter `npm run format`, vérifier le diff, commiter        |

## 15. Anti-patterns

| Anti-pattern                                   | Problème                                     | Correction                                                   |
| ---------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| Formater tout le dépôt dans chaque commit      | Diffs énormes et revues impossibles          | Formater uniquement les fichiers stagés                      |
| Mélanger reformatage et changement fonctionnel | Historique illisible                         | Commit de formatage séparé                                   |
| Ignorer les fichiers de configuration          | Incohérences entre éditeurs et CI            | Versionner `.prettierrc`, `.prettierignore`, `.editorconfig` |
| Utiliser Prettier comme linter                 | Les erreurs de logique ne sont pas détectées | Ajouter ESLint si nécessaire                                 |
| Désactiver le hook pour aller plus vite        | Le formatage devient aléatoire               | Corriger la cause du blocage                                 |
| Ne pas vérifier le formatage en CI             | Le hook peut être contourné                  | Ajouter `format:check` en CI                                 |

## 16. Checklist d'intégration

1. Prettier est installé en `devDependencies`.
2. `.prettierrc` décrit les règles du projet.
3. `.prettierignore` exclut les dépendances, secrets et fichiers générés.
4. Les scripts `format` et `format:check` existent.
5. `.editorconfig` aligne les éditeurs.
6. Le hook pre-commit exécute `lint-staged`.
7. Le glob `lint-staged` couvre les extensions formatées.
8. L'IDE utilise Prettier comme formateur.
9. La CI exécute `format:check`.
10. Un commit de formatage initial a été isolé des changements fonctionnels.

## 17. Pour aller plus loin

- **ESLint** : détecte les erreurs de logique et les mauvaises pratiques.
- **Stylelint** : applique le même principe au CSS.
- **EditorConfig** : aligne les éditeurs sur les conventions de base.
- **CI** : vérifie le formatage, les tests et le lint avant fusion.

Prettier n'est pas un outil isolé : il s'inscrit dans une chaîne de qualité où chaque outil a une
responsabilité distincte.
