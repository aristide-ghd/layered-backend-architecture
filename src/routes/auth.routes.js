const express = require('express');

const { validate } = require('../middlewares');
const validators = require('../validators');
const authController = require('../controllers/auth.controller');

/** Routes du domaine auth. */
const router = express.Router();

router.post('/register', validate(validators.register), authController.register);

exports.router = router;
