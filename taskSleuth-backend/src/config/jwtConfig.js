// taskSleuth-backend/src/config/jwtConfig.js

// Lemos a chave secreta do .env (deve ser importado no index.js ou nos arquivos que usarem)
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_nao_usar_em_prod';

// Opções de assinatura do token
const JWT_OPTIONS = {
    expiresIn: '7d', // O token expira em 7 dias (pode ser '1h', '30m', etc.)
    algorithm: 'HS256'
};

module.exports = {
    JWT_SECRET,
    JWT_OPTIONS,
};