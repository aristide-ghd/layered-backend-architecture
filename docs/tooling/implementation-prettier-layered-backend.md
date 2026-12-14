# Intégration de Prettier dans layered-backend-architecture

[← Guide universel](guide-integration-prettier.md) · [Retour au README](../../README.md)

Cette note décrit l'intégration **actuelle** de Prettier dans
layered-backend-architecture. Elle est destinée à
l'équipe du projet et ne fait pas partie du guide générique
[Intégrer Prettier dans un projet Node.js](guide-integration-prettier.md).

## 1. Vue d'ensemble

Prettier est installé en dépendance de développement et applique un style unique à l'ensemble du
dépôt. Le formatage est déclenché à trois niveaux :

1. **à l'enregistrement** dans l'IDE, si l'option est activée ;
2. **avant chaque commit**, via husky + lint-staged ;
3. **manuellement ou en CI**, via les scripts npm.

```
Développeur
    │
    ├── IDE (format on save)
    │
    └── git commit
            │
            ▼
      .husky/pre-commit
            │
            ▼
        npx lint-staged
            │
            ▼
      prettier --write
            │
            ▼
      commit formaté
```

## 2. Versions installées

| Outil         | Version  | Rôle                                |
| ------------- | -------- | ----------------------------------- |
| `prettier`    | `3.10.2` | Formatage du code                   |
| `husky`       | `9.1.7`  | Installation et exécution des hooks |
| `lint-staged` | `17.7.0` | Sélection des fichiers stagés       |

Ces dépendances figurent dans `devDependencies` et sont installées par `npm install`.

## 3. Fichiers et rôles

| Fichier             | Rôle dans le projet                                         |
| ------------------- | ----------------------------------------------------------- |
| `.prettierrc`       | Règles de formatage appliquées à tout le dépôt              |
| `.prettierignore`   | Dépendances, secrets, fichiers générés et artefacts exclus  |
| `.editorconfig`     | Indentation, encodage et fins de ligne communs aux éditeurs |
| `.husky/pre-commit` | Exécute `npx lint-staged` avant chaque commit               |
| `.husky/_`          | Fichiers générés par husky : ne pas modifier                |
| `package.json`      | Scripts npm, dépendances et configuration `lint-staged`     |

## 4. Configuration Prettier

### 4.1 `.prettierrc`

```json
{
  "singleQuote": true,
  "semi": true,
  "tabWidth": 4,
  "printWidth": 120,
  "trailingComma": "all",
  "arrowParens": "always",
  "endOfLine": "lf",
  "overrides": [
    {
      "files": ["*.json", "*.md", "*.yml", "*.yaml", "*.cff"],
      "options": {
        "tabWidth": 2
      }
    }
  ]
}
```

| Option          | Valeur              | Effet dans le projet                                    |
| --------------- | ------------------- | ------------------------------------------------------- |
| `singleQuote`   | `true`              | Guillemets simples en JavaScript                        |
| `semi`          | `true`              | Point-virgule en fin d'instruction                      |
| `tabWidth`      | `4`                 | Indentation de 4 espaces pour le code                   |
| `printWidth`    | `120`               | Largeur de ligne cible                                  |
| `trailingComma` | `"all"`             | Virgules finales dans les objets, tableaux et appels    |
| `arrowParens`   | `"always"`          | Parenthèses autour des paramètres de fonctions fléchées |
| `endOfLine`     | `"lf"`              | Fins de ligne Unix                                      |
| `overrides`     | JSON, MD, YAML, CFF | Indentation de 2 espaces pour ces fichiers              |

### 4.2 `.prettierignore`

```text
# Dépendances
node_modules
package-lock.json

# Variables d'environnement
.env
.env.*

# Fichiers générés / uploadés
uploads
coverage
dist
build

# Configuration IDE
.idea

# Fichiers minifiés
*.min.js
*.min.css
```

Ces chemins ne sont jamais formatés, même avec `npm run format`.

### 4.3 `.editorconfig`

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

[*.md]
trim_trailing_whitespace = false
```

`.editorconfig` aligne les éditeurs, mais Prettier reste la référence pour le formatage final.

## 5. Scripts npm

```json
{
  "scripts": {
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "prepare": "husky"
  }
}
```

| Commande               | Effet                                             |
| ---------------------- | ------------------------------------------------- |
| `npm run format`       | Formate tous les fichiers non ignorés du dépôt    |
| `npm run format:check` | Vérifie la conformité sans modifier les fichiers  |
| `npm install`          | Exécute `prepare`, qui initialise les hooks husky |

`format:check` est la commande à utiliser avant une Pull Request ou dans une future CI.

## 6. Hook pre-commit

### 6.1 Configuration

`package.json` contient :

```json
{
  "lint-staged": {
    "*.{js,json,md,html,css}": "prettier --write"
  }
}
```

`.husky/pre-commit` contient :

```bash
npx lint-staged
```

### 6.2 Déroulement

1. `npm install` exécute `prepare`, qui installe les hooks husky.
2. `git config core.hooksPath` pointe vers `.husky/_`.
3. Lors d'un `git commit`, husky exécute `.husky/pre-commit`.
4. `lint-staged` sélectionne les fichiers stagés correspondant à `*.{js,json,md,html,css}`.
5. Prettier reformate ces fichiers.
6. Les fichiers modifiés sont re-stagés automatiquement.
7. Le commit est créé, ou bloqué si Prettier échoue.

### 6.3 Périmètre du hook

Le hook couvre uniquement :

```text
*.js  *.json  *.md  *.html  *.css
```

Il ne couvre pas :

```text
*.yml  *.yaml  *.cff
```

Ces extensions sont pourtant prises en compte par les `overrides` de `.prettierrc`. Si le projet
ajoute des fichiers YAML ou CFF, il faut les ajouter au glob `lint-staged` pour qu'ils soient
formatés au commit.

## 7. Commandes et vérifications

### 7.1 Vérifier la version

```bash
npx prettier --version
```

Résultat attendu :

```text
3.10.2
```

### 7.2 Vérifier le formatage

```bash
npm run format:check
```

Résultat actuel :

```text
Checking formatting...
All matched files use Prettier code style!
```

### 7.3 Vérifier le hook

```bash
git config core.hooksPath
```

Résultat attendu :

```text
.husky/_
```

### 7.4 Formater le dépôt

```bash
npm run format
```

Cette commande modifie les fichiers non ignorés. Elle doit être suivie d'une vérification du diff
avant commit.

## 8. Intégration WebStorm

Dans **Settings > Languages & Frameworks > Prettier** :

- cocher **Automatic Prettier configuration** pour détecter `.prettierrc` ;
- cocher **Run on save** pour formater à l'enregistrement ;
- cocher **Prefer Prettier configuration to IDE code style**.

Dans **Settings > Tools > Actions on Save** :

- garder **Run Prettier** ;
- décocher **Reformat code** pour éviter un double formatage.

## 9. Maintenance

### 9.1 Modifier une règle

1. Modifier l'option dans `.prettierrc`.
2. Lancer `npm run format`.
3. Vérifier le diff.
4. Commiter le reformatage dans un commit dédié, séparé des changements fonctionnels.

### 9.2 Mettre à jour Prettier

1. Mettre à jour la dépendance.
2. Lancer `npm run format:check`.
3. Si nécessaire, lancer `npm run format` et commiter le reformatage séparément.
4. Vérifier que le hook fonctionne toujours après `npm install`.

### 9.3 Ajouter une extension

1. Ajouter l'extension au glob `lint-staged`.
2. Vérifier que Prettier supporte cette extension.
3. Ajouter éventuellement un `override` dans `.prettierrc`.
4. Tester avec un fichier stagé.

## 10. Limites et points d'attention

| Point                                | État actuel                                                   |
| ------------------------------------ | ------------------------------------------------------------- |
| CI                                   | Aucun workflow CI n'est configuré dans le dépôt               |
| Extensions couvertes par le hook     | JS, JSON, MD, HTML, CSS                                       |
| Extensions non couvertes par le hook | YAML, CFF                                                     |
| Fichiers générés                     | Exclus par `.prettierignore`                                  |
| Hook sur un dépôt fraîchement cloné  | Nécessite `npm install` pour être installé                    |
| Formatage de tout le dépôt           | Possible avec `npm run format`, à réserver aux commits dédiés |
| Secrets                              | `.env*` est exclu, aucun secret ne doit être versionné        |

> Le hook ne remplace pas `format:check` en CI : il peut être contourné avec `--no-verify`.

## 11. Dépannage

| Problème                             | Cause probable                               | Solution                                                     |
| ------------------------------------ | -------------------------------------------- | ------------------------------------------------------------ |
| Le hook ne se lance pas              | Husky n'est pas initialisé                   | Relancer `npm install`, vérifier `git config core.hooksPath` |
| `Permission denied` sur le hook      | Fichier non exécutable                       | `chmod +x .husky/pre-commit`                                 |
| Un fichier stagé n'est pas formaté   | Extension absente du glob `lint-staged`      | Ajouter l'extension au glob                                  |
| Un fichier n'est jamais formaté      | Présent dans `.prettierignore`               | Vérifier `.prettierignore`                                   |
| Fins de ligne modifiées sur Windows  | Configuration Git ou `endOfLine` incohérente | Garder `endOfLine: "lf"` et vérifier `core.autocrlf`         |
| Prettier et WebStorm se contredisent | WebStorm utilise son propre formateur        | Activer Prettier et décocher **Reformat code**               |
| `format:check` échoue en local       | Fichiers non formatés                        | Lancer `npm run format`, vérifier le diff, commiter          |

## 12. Checklist de validation

1. `prettier`, `husky` et `lint-staged` sont dans `devDependencies`.
2. `.prettierrc`, `.prettierignore` et `.editorconfig` sont versionnés.
3. `npm run format:check` passe sans erreur.
4. `git config core.hooksPath` retourne `.husky/_`.
5. Le hook formate un fichier JS stagé.
6. Le hook bloque un fichier non formaté si Prettier échoue.
7. Les fichiers `.env*`, `node_modules` et les artefacts sont exclus.
8. Les extensions YAML/CFF sont ajoutées au glob `lint-staged` si nécessaire.
9. Une future CI exécute `npm run format:check`.
10. Les reformatages massifs sont commités séparément.
