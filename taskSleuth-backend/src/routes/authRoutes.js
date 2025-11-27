// taskSleuth-backend/src/routes/authRoutes.js

const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');

// Rotas de Autenticação (acesso público)
// Mapeadas para /api/auth no index.js

// Rota para registrar um novo usuário
router.post('/register', AuthController.register);

// Rota para fazer login e receber um JWT
router.post('/login', AuthController.login);

module.exports = router;