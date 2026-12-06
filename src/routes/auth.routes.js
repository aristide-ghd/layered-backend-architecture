const express = require('express');

const { validate } = require('../middlewares');
const validators = require('../validators');
const authController = require('../controllers/auth.controller');

/** Déclare POST /auth/register et le branche sur le contrôleur auth. */
const router = express.Router();

router.post(
    '/register',
    validate(validators.authRegisterSchema),
    authController.register,
);

module.exports = router;
