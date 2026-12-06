const express = require('express');
const router = express.Router();

const { validate } = require('../middlewares');
const validators = require('../validators');
const authController = require('../controllers/auth.controller');

/** Déclare POST /auth/register et le branche sur le contrôleur auth. */
router.post(
    '/register',
    validate(validators.authRegisterSchema),
    authController.register,
);

module.exports = router;
