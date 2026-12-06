const express = require('express');

const { validate } = require('../middlewares');
const authValidator = require('../validators/auth.validator');
const authController = require('../controllers/auth.controller');

/**
 * Routes du domaine auth.
 *
 * Chemin + middlewares + contrôleur. Aucune logique métier.
 */
const router = express.Router();

router.post('/register', validate(authValidator.register), authController.register);

exports.router = router;
