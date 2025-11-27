// taskSleuth-backend/src/controllers/AuthController.js

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
// 🔑 CORREÇÃO APLICADA: Adicionando a extensão explícita '.js' para garantir que o Node encontre o arquivo.
const User = require('../models/Users.js');
const { JWT_SECRET, JWT_OPTIONS } = require('../config/jwtConfig'); 

// Função auxiliar para gerar o token
const generateToken = (id) => {
    return jwt.sign({ id }, JWT_SECRET, JWT_OPTIONS);
};

// 1. REGISTRO de Novo Usuário (CREATE)
exports.register = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username e senha são obrigatórios.' });
    }

    try {
        // Verifica se o usuário já existe
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.status(409).json({ error: 'Nome de usuário já está em uso.' });
        }

        // Criptografia da Senha (Segurança)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Cria o novo usuário no DB
        const newUser = await User.create({
            username,
            password: hashedPassword,
        });

        // Gera e retorna o token de acesso (sessão)
        const token = generateToken(newUser.id);
        
        // Retornamos apenas o token e o username, nunca a senha.
        return res.status(201).json({ 
            user: { id: newUser.id, username: newUser.username }, 
            token 
        });

    } catch (error) {
        console.error('Erro no registro:', error);
        return res.status(500).json({ error: 'Erro interno do servidor ao registrar usuário.' });
    }
};

// 2. LOGIN de Usuário Existente
exports.login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username e senha são obrigatórios.' });
    }

    try {
        // 1. Encontra o usuário pelo username
        const user = await User.findOne({ where: { username } });

        if (!user) {
            // Usamos uma mensagem genérica para segurança
            return res.status(401).json({ error: 'Credenciais inválidas.' });
        }

        // 2. Compara a senha fornecida com a senha hasheada no DB
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ error: 'Credenciais inválidas.' });
        }

        // 3. Se as credenciais estiverem corretas, gera o token
        const token = generateToken(user.id);

        return res.json({ 
            user: { id: user.id, username: user.username }, 
            token 
        });

    } catch (error) {
        console.error('Erro no login:', error);
        return res.status(500).json({ error: 'Erro interno do servidor ao autenticar.' });
    }
};