// taskSleuth-backend/src/middlewares/auth.js

const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/jwtConfig'); // Importa a chave secreta

module.exports = (req, res, next) => {
    // 1. Pega o cabeçalho de Autorização
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        // 401 Unauthorized: Token não fornecido
        return res.status(401).json({ error: 'Acesso negado. Token não fornecido.' });
    }

    // Espera-se o formato "Bearer <token>"
    const parts = authHeader.split(' ');
    
    if (parts.length !== 2) {
        // 401 Unauthorized: Formato inválido
        return res.status(401).json({ error: 'Formato do token inválido.' });
    }

    const [scheme, token] = parts;

    if (!/^Bearer$/i.test(scheme)) {
        // 401 Unauthorized: Esquema incorreto
        return res.status(401).json({ error: 'Token mal formatado. Deve ser do tipo Bearer.' });
    }

    // 2. Verifica e decodifica o token
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            // 401 Unauthorized: Token inválido ou expirado
            return res.status(401).json({ error: 'Token inválido ou expirado.' });
        }
        
        // 3. Anexa o ID do usuário (vindo do payload do JWT) à requisição.
        // req.userId será usado no TaskController para garantir que o usuário só acesse SUAS tarefas.
        req.userId = decoded.id; 
        
        return next(); // Prossegue para o próximo middleware ou controller
    });
};