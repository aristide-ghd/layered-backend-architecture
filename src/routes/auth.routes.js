const express = require('express');
const router = express.Router();

const middlewares = require('../middlewares');
const validators = require('../validators');
const controllers = require('../controllers');

/** Déclare POST /auth/register et le branche sur le contrôleur auth. */
router.post(
    '/register',
    middlewares.authRateLimiter,
    middlewares.validate(validators.authRegisterSchema),
    controllers.registerUser,
);

module.exports = router;
