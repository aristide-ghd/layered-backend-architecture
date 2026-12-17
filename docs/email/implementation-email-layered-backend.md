# Implémentation de l'intégration email dans layered-backend-architecture

[← Guide générique](guide-integration-email.md) · [Index documentation](../README.md)

Cette note décrit l'implémentation **actuelle** de l'intégration email dans ce projet. Elle
complète le guide générique et ne couvre pas encore le branchement du code de vérification
dans l'inscription (OTP/register).

## 1. Principes appliqués

- Les providers sont isolés derrière le contrat `sendMail({ from: { name, email }, to, subject, html })`.
- Le mailer normalise `from`, sélectionne le provider configuré et retourne `true`/`false`.
- Les templates sont des fonctions pures qui produisent du HTML échappé.
- Le notifier choisit le destinataire, le sujet et le template, sans accès base ni HTTP.
- Aucun controller ni service métier n'importe Nodemailer ou un SDK fournisseur.
- En test, un provider `fake` capture les emails sans contacter de serveur réel.

## 2. Arborescence implémentée

```text
src/
├── config/
│   ├── env.js                                  # Validation Joi des variables EMAIL_*
│   └── email.config.js                         # Configuration email validée
├── integrations/
│   ├── index.js                                # Barrel de la couche integrations
│   └── email/
│       ├── index.js                            # Barrel : sendEmail + templates
│       ├── mailer.js                           # createMailer(provider) + sendEmail()
│       ├── providers/
│       │   ├── index.js                        # Registre smtp / brevo (+ fake en test)
│       │   ├── smtp.provider.js                # Envoi SMTP via Nodemailer
│       │   └── brevo.provider.js               # Envoi via l'API HTTP Brevo
│       └── templates/
│           ├── index.js                        # Barrel des templates
│           ├── layout.js                       # Squelette HTML commun
│           ├── partials/
│           │   └── button.js                   # Bouton HTML réutilisable
│           └── auth/
│               └── emailVerificationCode.template.js
├── services/
│   └── notifications/
│       ├── index.js                            # Barrel des notifiers
│       └── auth.notifier.js                    # Notifier du code de vérification
└── utils/
    ├── escapeHtml.util.js                      # Échappement HTML
    └── index.js                                # Barrel utils
```

## 3. Rôle des fichiers

| Fichier                                                                   | Responsabilité unique                                                 |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `src/config/env.js`                                                       | Valider les variables `EMAIL_*` avec Joi et construire `config.email` |
| `src/config/email.config.js`                                              | Exposer la configuration email validée                                |
| `src/integrations/email/providers/smtp.provider.js`                       | Envoyer via SMTP avec un transport Nodemailer créé une seule fois     |
| `src/integrations/email/providers/brevo.provider.js`                      | Envoyer via l'API HTTP Brevo (`fetch`)                                |
| `src/integrations/email/providers/index.js`                               | Enregistrer les providers disponibles (`fake` uniquement en test)     |
| `src/integrations/email/mailer.js`                                        | Normaliser l'enveloppe, appeler le provider, journaliser l'échec      |
| `src/integrations/email/templates/layout.js`                              | Fournir le squelette HTML commun                                      |
| `src/integrations/email/templates/partials/button.js`                     | Fournir un bouton HTML réutilisable                                   |
| `src/integrations/email/templates/auth/emailVerificationCode.template.js` | Produire le HTML du code de vérification                              |
| `src/services/notifications/auth.notifier.js`                             | Choisir destinataire, sujet et template du code de vérification       |
| `src/utils/escapeHtml.util.js`                                            | Neutraliser les caractères HTML dangereux                             |

## 4. Configuration

Variables déclarées dans `.env.example` :

```dotenv
EMAIL_PROVIDER=smtp
EMAIL_FROM=contact@example.com
EMAIL_SENDER_NAME=API Bibliothèque

# SMTP
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=contact@example.com
EMAIL_PASS=mot_de_passe

# Brevo
# EMAIL_API_KEY=cle_api_brevo
```

Règles de validation au démarrage :

- `EMAIL_FROM` est requis et doit être un email valide.
- `EMAIL_SENDER_NAME` vaut `API Bibliothèque` par défaut.
- `EMAIL_PROVIDER` accepte `smtp` ou `brevo` (et `fake` uniquement en test, `NODE_ENV=test`).
- Avec `smtp`, `EMAIL_HOST`, `EMAIL_USER` et `EMAIL_PASS` sont requis ; `EMAIL_PORT`
  vaut `587` par défaut et `EMAIL_SECURE` vaut `false` par défaut.
- Avec `brevo`, `EMAIL_API_KEY` est requis.
- Les secrets ne sont jamais journalisés.

## 5. Flux d'envoi

```text
Notifier (auth.notifier.js)
    ↓ choisit destinataire, sujet et template
Template (emailVerificationCode.template.js)
    ↓ rend le HTML avec échappement
Mailer (sendEmail)
    ↓ construit from { name, email } et appelle le provider
Provider (smtp | brevo)
    ↓ envoie réellement le message
```

En cas d'échec du provider, le mailer journalise l'erreur et retourne `false`. Une erreur
d'envoi ne doit pas annuler une écriture déjà persistée (voir guide, anti-patterns).

## 6. Ajouter un email

1. Créer le template dans `src/integrations/email/templates/<domaine>/<evenement>.template.js`.
2. L'exporter dans `src/integrations/email/templates/index.js`.
3. Ajouter la fonction `notify...` dans `src/services/notifications/<domaine>.notifier.js`.
4. Déclencher le notifier depuis le service métier, jamais depuis le controller.
5. Ajouter les tests unitaires associés avec le fake provider.

## 7. Tests

- `tests/fakes/fake.provider.js` mémorise les messages dans `sent` et expose `reset()`.
- Les tests unitaires des providers, du mailer, des templates et du notifier se trouvent
  sous `tests/unit/integrations/` et `tests/unit/services/notifications/`.
- `.env.test.example` configure `EMAIL_PROVIDER=fake` pour éviter tout envoi réel.

## 8. Suite prévue

Le branchement dans l'inscription reste à faire : génération et hachage du code OTP,
persistance dans `OtpCode`, puis appel de `notifyEmailVerificationCode` depuis le service
d'authentification après création de l'utilisateur. Le contrat HTTP de `register` restera
inchangé (aucun champ supplémentaire dans la réponse).
