# 🌐 Documentation API — par domaine

[← Index documentation](../README.md)

La documentation de l'API est organisée **par domaine** dans ce dossier :
chaque domaine possède son propre sous-dossier avec son index, son guide et
un fichier par section d'API.

## Domaines

| Domaine                  | Description                                     | Endpoints implémentés            |
| ------------------------ | ----------------------------------------------- | -------------------------------- |
| [auth](./auth/README.md) | Inscription du personnel (`ADMIN`, `LIBRARIAN`) | 1 (`POST /api/v1/auth/register`) |

## Organisation d'un domaine

```text
docs/api/<domaine>/
├── README.md              # Index du domaine (vue d'ensemble, statistiques)
├── GUIDE.md               # Démarrage, exemples curl, tests
├── NN-<section>.md        # Un fichier par section d'API (endpoints)
└── 99-annexes.md          # Erreurs propres au domaine
```

## Référence transverse

- [Conventions de l'API](../reference/conventions.md) — base URL, headers, formats, codes HTTP
- [Erreurs partagées](../reference/errors.md) — enveloppe et codes d'erreur communs

> Seuls les endpoints **implémentés** sont documentés, conformément au
> [protocole de mise à jour](../internal/ai-update-protocol.md).
