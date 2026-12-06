# Domaine

Domaine d'exemple : gestion de prêts de bibliothèque — livres, membres et prêts.

## Entités

### User — utilisateur (personnel)

| Champ                     | Type     | Contraintes                                 |
| ------------------------- | -------- | ------------------------------------------- |
| `id`                      | UUID     | PK, généré par la base                      |
| `email`                   | string   | unique, identifiant de connexion            |
| `passwordHash`            | string   | hash argon2                                 |
| `name`                    | string   | nom complet                                 |
| `role`                    | `Role`   | `ADMIN` \| `LIBRARIAN` (défaut `LIBRARIAN`) |
| `createdAt` / `updatedAt` | datetime | horodatage                                  |

### Member — membre de la bibliothèque

| Champ                     | Type           | Contraintes                               |
| ------------------------- | -------------- | ----------------------------------------- |
| `id`                      | UUID           | PK                                        |
| `name`                    | string         | nom complet                               |
| `email`                   | string         | unique                                    |
| `phone`                   | string?        | optionnel                                 |
| `status`                  | `MemberStatus` | `ACTIVE` \| `SUSPENDED` (défaut `ACTIVE`) |
| `createdAt` / `updatedAt` | datetime       | horodatage                                |

### Book — livre

| Champ                     | Type     | Contraintes                   |
| ------------------------- | -------- | ----------------------------- |
| `id`                      | UUID     | PK                            |
| `title`                   | string   | titre                         |
| `author`                  | string   | auteur                        |
| `isbn`                    | string   | unique                        |
| `copiesTotal`             | int      | nombre d'exemplaires possédés |
| `copiesAvailable`         | int      | exemplaires disponibles       |
| `createdAt` / `updatedAt` | datetime | horodatage                    |

### Loan — prêt

| Champ                     | Type          | Contraintes                         |
| ------------------------- | ------------- | ----------------------------------- |
| `id`                      | UUID          | PK                                  |
| `bookId`                  | string        | FK → `Book`                         |
| `memberId`                | string        | FK → `Member`                       |
| `status`                  | `LoanStatus`  | `ACTIVE` \| `RETURNED` \| `OVERDUE` |
| `borrowedAt`              | datetime      | date d'emprunt                      |
| `dueAt`                   | datetime      | échéance de retour                  |
| `returnedAt`              | datetime?     | date de retour effectif             |
| `fineAmount`              | decimal(10,2) | amende (0 si aucun retard)          |
| `createdAt` / `updatedAt` | datetime      | horodatage                          |

## Enums

| Enum           | Valeurs                         |
| -------------- | ------------------------------- |
| `Role`         | `ADMIN`, `LIBRARIAN`            |
| `MemberStatus` | `ACTIVE`, `SUSPENDED`           |
| `LoanStatus`   | `ACTIVE`, `RETURNED`, `OVERDUE` |

## Relations

```text
Member 1 ──── * Loan * ──── 1 Book
```

- Un membre a plusieurs prêts ; un livre a plusieurs prêts.
- Suppression d'un livre ou d'un membre bloquée tant qu'un prêt y fait référence
  (`ON DELETE RESTRICT`).
- Index sur `Loan.bookId`, `Loan.memberId`, `Loan.status`.

## Règles implémentées

| Règle        | Description                                                                          |
| ------------ | ------------------------------------------------------------------------------------ |
| Email unique | Un utilisateur par email à l'inscription (contrainte `@unique` + règle applicative). |

Les autres règles (quota, disponibilité, retards, amendes) ne sont pas encore
implémentées et ne sont donc pas documentées ici.
