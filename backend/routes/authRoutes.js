const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require("../middlewares/authMiddleware");
const { loginLimiter } = require("../middlewares/rateLimit");
const { loginValidator, changePasswordValidator } = require("../validators/authValidators");

const router = express.Router();

router.post('/login', loginLimiter, loginValidator, authController.login);
router.get('/me', protect, authController.me);
router.post('/logout', authController.logout);
router.patch('/password', protect, changePasswordValidator, authController.changePassword);

module.exports = router;
