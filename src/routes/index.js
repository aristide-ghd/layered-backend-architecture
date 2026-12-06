const express = require('express');

/**
 * Routeur racine de l'API.
 *
 * Les routeurs de domaine seront montés ici, par exemple :
 *   router.use('/books', require('./book.routes'));
 *   router.use('/members', require('./member.routes'));
 *   router.use('/loans', require('./loan.routes'));
 *
 * Une route déclare uniquement : chemin + middlewares + contrôleur.
 * Aucune logique métier ici.
 */
const router = express.Router();

router.use('/auth', require('./auth.routes').router);

module.exports = router;
