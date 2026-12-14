# Intégrer un service email : architecture et SRP

Ce guide explique comment architecturer une intégration email dans un backend Node.js. Les
exemples utilisent CommonJS et Express, mais la séparation des responsabilités est transposable à
un autre framework Node.js (Fastify, NestJS...) ou à un autre langage. Le guide est
**indépendant du fournisseur et du domaine métier** : la même structure fonctionne avec Gmail,
Hostinger, Brevo, SendGrid, Resend, Mailgun, Amazon SES ou un serveur SMTP interne.

L'objectif est qu'un développeur puisse :

- comprendre où placer chaque fichier et quelle est sa responsabilité unique ;
- changer de fournisseur sans modifier le métier, les notifiers ni les templates ;
- tester l'envoi sans contacter un vrai serveur ;
- faire évoluer l'intégration sans créer de dépendances circulaires.

## 1. Principes directeurs

### 1.1 Une responsabilité par fichier (SRP)

Chaque fichier répond à **une seule question** :

| Question                                           | Fichier responsable |
| -------------------------------------------------- | ------------------- |
| Que faire de la requête HTTP ?                     | Controller          |
| Quel est le cas d'usage métier et quand notifier ? | Service métier      |
| Qui notifier, avec quel sujet et quel template ?   | Notifier            |
| À quoi ressemble le message ?                      | Template            |
| Comment construire l'enveloppe de l'email ?        | Mailer              |
| Comment envoyer concrètement chez le fournisseur ? | Provider            |
| Où lire les identifiants et options ?              | Configuration       |

> Règle : si un fichier a besoin de changer pour deux raisons différentes, il porte trop de
> responsabilités.

### 1.2 Inversion de dépendance

Le métier ne doit **jamais** importer directement Nodemailer, le SDK Brevo ou `fetch`.
Il dépend uniquement d'un contrat stable :

```js
sendMail({ from: { name, email }, to, subject, html }) => Promise;
```

Chaque fournisseur est un **adaptateur** qui implémente ce contrat. Le reste de l'application
ignore totalement comment l'email est réellement envoyé.

### 1.3 Ce qui doit rester stable

Quand on change de fournisseur, seuls ces éléments devraient changer :

- le fichier du provider ;
- les variables d'environnement ;
- éventuellement l'enregistrement du provider dans le registre.

Les controllers, services métier, notifiers et templates ne doivent **pas** être modifiés.

## 2. Flux d'un envoi

```
Requête HTTP
    │
    ▼
Controller                         ← adaptation HTTP uniquement
    │
    ▼
Service métier                     ← cas d'usage, persistance, règles
    │
    ▼
Notifier                           ← destinataire, sujet, choix du template
    │
    ▼
Template                           ← rendu HTML pur
    │
    ▼
Mailer                             ← enveloppe from/to/subject/html
    │
    ▼
Provider                           ← SMTP, API HTTP, SDK...
    │
    ▼
Serveur d'envoi (Gmail, Hostinger, Brevo...)
```

Le flux peut aussi être déclenché par une tâche planifiée, un consumer de file d'attente ou un
script CLI : dans ce cas, on appelle directement le **service métier**, sans passer par le
controller. C'est justement l'intérêt de placer le déclenchement dans la couche service.

## 3. Les responsabilités en détail

| Couche                       | Responsabilité unique                                                                              | Ne doit jamais faire                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Controller**               | Traduire HTTP ↔ métier : lire `req`, appeler le service, renvoyer une réponse                      | Construire du HTML, appeler un provider, contenir des règles métier |
| **Service métier**           | Exécuter un cas d'usage complet : validation métier, persistance, appel du notifier                | Connaître `req`/`res`, Nodemailer, le SDK du fournisseur            |
| **Notifier**                 | Décider **qui** reçoit, **quel sujet**, **quel template**, avec quelles données                    | Envoyer directement, accéder à la base, construire du HTML          |
| **Template**                 | Transformer des données en HTML (fonction pure)                                                    | Accéder au réseau ou à la base, contenir des secrets                |
| **Layout / partial**         | Fournir la structure ou un fragment HTML réutilisable                                              | Contenir de logique métier                                          |
| **Mailer**                   | Normaliser l'appel : ajouter l'expéditeur, appeler le provider, journaliser, retourner un résultat | Choisir le destinataire ou le contenu                               |
| **Provider**                 | Envoyer le message via un transport concret (SMTP, API, SDK)                                       | Connaître les templates ou les règles métier                        |
| **Registre provider**        | Sélectionner l'adaptateur à partir de la configuration                                             | Envoyer des emails                                                  |
| **Configuration**            | Lire et valider les variables d'environnement                                                      | Contenir des secrets en dur                                         |
| **Utilitaire d'échappement** | Neutraliser les caractères HTML dangereux                                                          | Modifier le contenu métier                                          |

## 4. Contrat d'un provider

Tous les providers doivent exposer la même interface minimale. Le reste (retour exact du
fournisseur, gestion des erreurs propriétaires) reste interne au provider.

```js
/**
 * @typedef {Object} MailAddress
 * @property {string} name  - Nom affiché de l'expéditeur
 * @property {string} email - Adresse email de l'expéditeur
 */

/**
 * @typedef {Object} MailOptions
 * @property {MailAddress} from - Expéditeur (nom + adresse)
 * @property {string} to        - Destinataire
 * @property {string} subject   - Sujet
 * @property {string} html      - Corps HTML
 */

/**
 * Contrat que chaque provider doit respecter.
 * @typedef {Object} MailProvider
 * @property {(options: MailOptions) => Promise<unknown>} sendMail
 */
```

Conventions recommandées :

- le provider **lève une erreur** en cas d'échec, il ne retourne pas silencieusement `false` ;
- le mailer est le seul endroit qui transforme cette erreur en résultat normalisé (`true`/`false`
  ou objet `{ ok, error }`) ;
- le provider reçoit `from`, `to` et `subject` mais ne **décide** ni du destinataire ni du sujet ;
- le mailer normalise toujours `from` sous la forme `{ name, email }` pour tous les providers.

## 5. Arborescence cible et rôle des fichiers

Voici une arborescence générique, réutilisable dans un projet Node.js. Les noms peuvent être
adaptés, mais les responsabilités doivent rester séparées.

```
src/
├── config/
│   └── email.config.js                    # Lecture/validation des variables email
├── integrations/
│   └── email/
│       ├── index.js                       # Barrel : mailer + templates
│       ├── mailer.js                      # Façade sendEmail()
│       ├── providers/
│       │   ├── index.js                   # Registre des providers disponibles
│       │   ├── smtp.provider.js           # Adaptateur SMTP générique
│       │   └── brevo.provider.js          # Adaptateur API Brevo
│       └── templates/
│           ├── index.js                   # Barrel : tous les templates
│           ├── layout.js                  # Squelette HTML commun
│           ├── partials/
│           │   └── button.js              # Fragment HTML réutilisable
│           └── account/
│               └── accountValidated.template.js
├── services/
│   ├── index.js                           # Barrel : services métier + notifiers
│   ├── accounts/
│   │   └── account.service.js             # Cas d'usage : validation de compte
│   └── notifications/
│       ├── index.js                       # Barrel : notifiers
│       └── account.notifier.js            # Politique de notification compte
└── utils/
    └── escapeHtml.util.js                 # Échappement HTML
```

### Rôle de chaque fichier

| Fichier                                                                 | Rôle unique                                                                   |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/config/email.config.js`                                            | Lire `EMAIL_*`, valider la configuration, exposer un objet typé               |
| `src/integrations/email/index.js`                                       | Exposer `sendEmail` et les templates via un point d'entrée unique             |
| `src/integrations/email/mailer.js`                                      | `sendEmail(destinataire, sujet, html)` : enveloppe, provider, log, résultat   |
| `src/integrations/email/providers/index.js`                             | Registre `{ smtp, brevo, ... }` pour choisir le provider par configuration    |
| `src/integrations/email/providers/smtp.provider.js`                     | Envoyer via un serveur SMTP (Hostinger, OVH, interne...)                      |
| `src/integrations/email/providers/brevo.provider.js`                    | Envoyer via l'API HTTP Brevo                                                  |
| `src/integrations/email/templates/index.js`                             | Exporter tous les templates                                                   |
| `src/integrations/email/templates/layout.js`                            | Fournir le squelette HTML commun                                              |
| `src/integrations/email/templates/partials/button.js`                   | Fournir un bouton HTML réutilisable                                           |
| `src/integrations/email/templates/account/accountValidated.template.js` | Produire le HTML de validation de compte                                      |
| `src/services/accounts/account.service.js`                              | Orchestrer le cas d'usage « valider un compte » et déclencher la notification |
| `src/services/notifications/index.js`                                   | Exporter les notifiers                                                        |
| `src/services/notifications/account.notifier.js`                        | Choisir destinataire, sujet et template pour les emails de compte             |
| `src/utils/escapeHtml.util.js`                                          | Échapper les valeurs dynamiques avant insertion dans le HTML                  |

### Conventions de nommage

| Type de fichier | Suffixe / motif             | Exemple                                 |
| --------------- | --------------------------- | --------------------------------------- |
| Provider        | `<fournisseur>.provider.js` | `smtp.provider.js`, `brevo.provider.js` |
| Template        | `<evenement>.template.js`   | `accountValidated.template.js`          |
| Notifier        | `<domaine>.notifier.js`     | `account.notifier.js`                   |
| Service métier  | `<domaine>.service.js`      | `account.service.js`                    |
| Barrel          | `index.js`                  | `providers/index.js`                    |
| Utilitaire      | `<nom>.util.js`             | `escapeHtml.util.js`                    |
| Configuration   | `<sujet>.config.js`         | `email.config.js`                       |

> Un barrel (`index.js`) ne contient **aucune logique** : uniquement des réexports.

## 6. Configuration indépendante du fournisseur

La configuration doit décrire des **besoins**, pas un fournisseur particulier.

```dotenv
# Commun
EMAIL_PROVIDER=smtp
EMAIL_FROM=contact@exemple.com
EMAIL_SENDER_NAME=MonApp

# Provider SMTP (Hostinger, OVH, serveur interne...)
EMAIL_HOST=smtp.hostinger.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=contact@exemple.com
EMAIL_PASS=mot_de_passe

# Provider API (Brevo, Resend, SendGrid...)
# EMAIL_API_KEY=...
```

Exemple de fichier de configuration :

```js
// src/config/email.config.js
require('dotenv').config();

const providerName = process.env.EMAIL_PROVIDER || 'smtp';

module.exports = {
  provider: providerName,
  from: process.env.EMAIL_FROM,
  senderName: process.env.EMAIL_SENDER_NAME || 'MonApp',
  smtp: {
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  apiKey: process.env.EMAIL_API_KEY,
};
```

Règles :

- ne jamais coder un secret en dur ;
- valider au démarrage que le provider demandé existe ;
- ne pas exposer les identifiants dans les logs ;
- documenter chaque variable dans `.env.example`.

## 7. Implémenter un fournisseur concret

Le principe est toujours le même : **un fichier provider = un fournisseur**. Le provider reçoit
uniquement `{ from: { name, email }, to, subject, html }` et implémente `sendMail()`.

### 7.1 Exemple SMTP générique (Hostinger, OVH, serveur interne)

```js
// src/integrations/email/providers/smtp.provider.js
const nodemailer = require('nodemailer');
const emailConfig = require('../../../config/email.config');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: emailConfig.smtp.host,
      port: emailConfig.smtp.port,
      secure: emailConfig.smtp.secure,
      auth: {
        user: emailConfig.smtp.user,
        pass: emailConfig.smtp.pass,
      },
    });
  }

  return transporter;
};

exports.sendMail = ({ from, ...mailOptions }) =>
  getTransporter().sendMail({
    from: `"${from.name}" <${from.email}>`,
    ...mailOptions,
  });
```

Configuration Hostinger correspondante :

```dotenv
EMAIL_PROVIDER=smtp
EMAIL_HOST=smtp.hostinger.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=contact@mondomaine.com
EMAIL_PASS=mot_de_passe
```

> Le transport est créé une seule fois (singleton paresseux) pour éviter d'ouvrir une connexion
> SMTP à chaque email.

### 7.2 Exemple API HTTP (Brevo)

```js
// src/integrations/email/providers/brevo.provider.js
const emailConfig = require('../../../config/email.config');

exports.sendMail = async ({ from, to, subject, html }) => {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': emailConfig.apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: from.name, email: from.email },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Brevo a refusé l'envoi (${response.status})`);
  }

  return response.json();
};
```

Configuration Brevo correspondante :

```dotenv
EMAIL_PROVIDER=brevo
EMAIL_FROM=contact@exemple.com
EMAIL_SENDER_NAME=MonApp
EMAIL_API_KEY=cle_api_brevo
```

> `fetch` est disponible nativement à partir de Node.js 18. Sur une version plus ancienne,
> utiliser `axios`, `node-fetch` ou le SDK officiel du fournisseur.

> Brevo attend le nom et l'adresse de l'expéditeur séparément. Le contrat normalise déjà `from`
> sous la forme `{ name, email }` : chaque provider l'adapte ensuite au format attendu par son
> API ou son transport.

### 7.3 Enregistrer le provider

```js
// src/integrations/email/providers/index.js
const smtp = require('./smtp.provider');
const brevo = require('./brevo.provider');

module.exports = { smtp, brevo };
```

Le mailer sélectionne ensuite le provider selon `EMAIL_PROVIDER` :

```js
// src/integrations/email/mailer.js
const emailConfig = require('../../config/email.config');
const providers = require('./providers');

const provider = providers[emailConfig.provider];

if (!provider) {
  throw new Error(`Provider email inconnu : "${emailConfig.provider}"`);
}

exports.sendEmail = async (to, subject, html) => {
  try {
    await provider.sendMail({
      from: { name: emailConfig.senderName, email: emailConfig.from },
      to,
      subject,
      html,
    });

    return true;
  } catch (error) {
    console.error("Échec de l'envoi de l'email", error);
    return false;
  }
};
```

### 7.4 Ce qui change selon le fournisseur

| Élément                                | SMTP (Hostinger, OVH...)                               | API (Brevo, Resend...) | Gmail                                                   |
| -------------------------------------- | ------------------------------------------------------ | ---------------------- | ------------------------------------------------------- |
| Fichier provider                       | `smtp.provider.js`                                     | `brevo.provider.js`    | `gmail.provider.js`                                     |
| Bibliothèque                           | Nodemailer                                             | `fetch` ou SDK         | Nodemailer                                              |
| Variables principales                  | `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` | `EMAIL_API_KEY`        | `EMAIL_USER`, `EMAIL_PASS` (mot de passe d'application) |
| Mailer, notifiers, templates, services | **inchangés**                                          | **inchangés**          | **inchangés**                                           |

C'est ce découplage qui rend l'architecture réutilisable d'un projet à l'autre.

## 8. Déclencher l'email depuis la couche service

### 8.1 Principe

Un controller ne doit pas décider d'envoyer un email. Il reçoit une requête HTTP, appelle un
**service métier**, puis renvoie une réponse. Le service métier orchestre le cas d'usage :
validation, persistance, règles, puis déclenchement de la notification.

```
Controller  →  Service métier  →  Notifier  →  Mailer  →  Provider
   (HTTP)        (cas d'usage)     (message)    (envoi)
```

Cette séparation permet notamment :

- de réutiliser le cas d'usage depuis un script, un cron ou un consumer de file d'attente ;
- de tester le métier sans HTTP ;
- de déplacer ou remplacer le notifier sans toucher aux routes ;
- de garder les controllers minces et lisibles.

### 8.2 Cas fréquent : appel direct depuis le controller (transitoire)

Il est fréquent de commencer par appeler le notifier directement dans le controller :

```js
// Exemple transitoire : appel direct depuis le controller
await accountRepository.save(account);

await notifications.notifyAccountActivated({ account });
```

Cela fonctionne, mais le controller porte alors deux responsabilités : l'adaptation HTTP et
l'orchestration métier. Si votre code ressemble à cela, considérez cette situation comme un
**état transitoire**, pas comme l'architecture cible.

### 8.3 Architecture cible

Créer un service métier par domaine, par exemple :

```
src/services/
├── accounts/
│   └── account.service.js        # activation, suspension de compte
└── orders/
    └── order.service.js          # création, validation de commande
```

Le service métier contient le cas d'usage et appelle le notifier :

```js
// src/services/accounts/account.service.js
const accountRepository = require('../../repositories/account.repository');
const notifications = require('../notifications');

exports.activateAccount = async function activateAccount({ accountId }) {
  const account = await accountRepository.findById(accountId);

  if (!account) {
    throw new Error('Compte introuvable');
  }

  account.status = 'active';
  await accountRepository.save(account);

  // Le service décide du moment ; le notifier décide du message.
  await notifications.notifyAccountActivated({ account });

  return account;
};
```

Le controller devient un simple adaptateur HTTP :

```js
// src/controllers/account.controller.js
const accountService = require('../services/accounts/account.service');

exports.activateAccount = async (req, res) => {
  const account = await accountService.activateAccount({ accountId: req.params.id });

  res.status(200).json({
    message: 'Compte activé avec succès',
    accountId: account.id,
  });
};
```

### 8.4 Règles d'intégration

| Règle                                                              | Pourquoi                                        |
| ------------------------------------------------------------------ | ----------------------------------------------- |
| Aucun appel `notify...` dans un controller                         | Garder le controller limité au HTTP             |
| Un service métier par domaine fonctionnel                          | Éviter les services « fourre-tout »             |
| Le service métier ne connaît ni `req`, ni `res`, ni Nodemailer     | Le rendre réutilisable et testable              |
| Le notifier ne fait aucune requête en base                         | Il reçoit les données déjà chargées             |
| Le service passe au notifier uniquement les données nécessaires    | Éviter de coupler le message au modèle complet  |
| Les erreurs d'envoi ne doivent pas annuler une écriture déjà faite | L'email est une conséquence, pas la transaction |

> Un appel direct depuis un controller doit rester transitoire : le déclenchement appartient à la
> couche service. Le déplacement peut se faire progressivement, domaine par domaine, sans changer
> les templates ni les providers.

## 9. Ajouter un nouvel email

Prenons l'exemple d'un email de suspension de compte.

### Étape 1 — Créer le template

Fichier concerné :
`src/integrations/email/templates/account/accountSuspended.template.js`

```js
const { escapeHtml } = require('../../../../utils/escapeHtml.util');
const { layout } = require('../layout');

exports.accountSuspended = function accountSuspended({ name, reason }) {
  return layout({
    title: 'Suspension de votre compte',
    titleColor: 'red',
    children: `
            <p>Bonjour <strong>${escapeHtml(name)}</strong>,</p>
            <p>Votre compte a été suspendu pour le motif suivant :</p>
            <p><strong>${escapeHtml(reason)}</strong></p>
        `,
  });
};
```

Rôle : produire uniquement du HTML à partir de données déjà validées.

### Étape 2 — Exporter le template

Fichier à modifier : `src/integrations/email/templates/index.js`

```js
const accountSuspended = require('./account/accountSuspended.template');

module.exports = {
  // ...
  ...accountSuspended,
};
```

### Étape 3 — Ajouter la fonction au notifier

Fichier à modifier : `src/services/notifications/account.notifier.js`

```js
const { accountSuspended, sendEmail } = require('../../integrations');

exports.notifySuspended = async function notifySuspended({ account, reason }) {
  const html = accountSuspended({
    name: account.name,
    reason,
  });

  return sendEmail(account.email, 'Suspension de votre compte', html);
};
```

Rôle : choisir le destinataire, le sujet et le template. Aucune règle métier, aucun accès base.

### Étape 4 — Déclencher depuis le service métier

Fichier à modifier : `src/services/accounts/account.service.js`

```js
const accountRepository = require('../../repositories/account.repository');
const notifications = require('../notifications');

exports.suspendAccount = async function suspendAccount({ accountId, reason }) {
  const account = await accountRepository.findById(accountId);

  if (!account) {
    throw new Error('Compte introuvable');
  }

  account.status = 'suspended';
  await accountRepository.save(account);

  await notifications.notifySuspended({ account, reason });

  return account;
};
```

### Étape 5 — Appeler le service depuis le controller

```js
// src/controllers/account.controller.js
await accountService.suspendAccount({ accountId: req.params.id, reason: 'Impayé' });
```

Résumé des fichiers touchés : **1 template créé, 1 barrel modifié, 1 notifier complété,
1 service métier complété, 1 controller allégé**.

## 10. Tester sans envoyer de vrais emails

L'architecture doit permettre de tester les templates, les notifiers et les services sans réseau.

### 10.1 Fake provider

Créer un provider de test (jamais utilisé en production) :

```js
// tests/fakes/fake.provider.js
const sent = [];

exports.sendMail = async (mailOptions) => {
  sent.push(mailOptions);
  return { accepted: [mailOptions.to] };
};

exports.sent = sent;
exports.reset = () => sent.splice(0, sent.length);
```

Puis l'utiliser via la configuration de test :

```dotenv
EMAIL_PROVIDER=fake
```

et l'enregistrer uniquement dans l'environnement de test :

```js
// src/integrations/email/providers/index.js
const providers = {
  smtp: require('./smtp.provider'),
  brevo: require('./brevo.provider'),
};

if (process.env.NODE_ENV === 'test') {
  providers.fake = require('../../../../tests/fakes/fake.provider');
}
```

### 10.2 Ce qu'il faut tester

| Niveau   | Test recommandé                                                         |
| -------- | ----------------------------------------------------------------------- |
| Template | Snapshot ou assertions sur le HTML généré, avec données échappées       |
| Notifier | Vérifier le destinataire, le sujet et le template appelé                |
| Service  | Vérifier l'ordre métier : persistance puis notification                 |
| Provider | Test d'intégration séparé, avec un serveur SMTP de test ou un mock HTTP |
| Mailer   | Vérifier le retour `true`/`false` et la journalisation                  |

> Pour faciliter l'injection d'un faux provider, une variante consiste à exposer une fabrique
> `createMailer(provider)` dans `mailer.js`. Le reste de l'architecture ne change pas.

## 11. Anti-patterns et checklist

### 11.1 Anti-patterns à éviter

| Anti-pattern                                         | Problème                                    | Correction                                  |
| ---------------------------------------------------- | ------------------------------------------- | ------------------------------------------- |
| HTML construit dans le controller ou le service      | Mélange métier et présentation              | Déplacer dans un template                   |
| `nodemailer` ou le SDK Brevo importé dans un service | Le métier dépend du fournisseur             | Passer par le provider et le mailer         |
| `notify...` appelé depuis un controller              | Controller trop responsable                 | Déplacer l'appel dans le service métier     |
| Un template qui interroge la base                    | Template non testable et couplé             | Passer les données en paramètres            |
| Identifiants en dur dans le code                     | Fuite de secrets                            | Utiliser `.env`                             |
| Destinataire ou sujet choisis dans le template       | Responsabilité du notifier mélangée         | Garder le template purement présentationnel |
| Envoi d'email dans une transaction bloquante         | Un échec d'email annule le métier           | Journaliser et ne pas bloquer               |
| Un seul fichier « emailService » qui fait tout       | Violation de SRP, difficile à faire évoluer | Découper par responsabilité                 |

### 11.2 Checklist pour un nouveau projet

1. Définir le contrat `sendMail({ from: { name, email }, to, subject, html })`.
2. Créer un fichier par responsabilité : config, mailer, provider, template, notifier, service.
3. Ajouter un registre de providers et une validation du provider configuré.
4. Centraliser les variables dans `.env` et documenter `.env.example`.
5. Créer un layout HTML commun et un utilitaire d'échappement.
6. Faire déclencher les notifications par les services métier, jamais par les controllers.
7. Écrire des templates purs et des notifiers sans accès base.
8. Tester avec un fake provider et des snapshots de templates.
9. Vérifier l'absence de cycles avec un outil comme `madge`.
10. Documenter les fichiers et leurs responsabilités pour les prochains développeurs.
