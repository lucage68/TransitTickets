const express = require('express');
const router = express.Router();
const { login, logout, getMe, register, resetPassword } = require('../controllers/authController');
const protect = require('../middleware/auth');

router.post('/login', login);
router.post('/reset-password', resetPassword);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/register', protect, register);

module.exports = router;