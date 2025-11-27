// taskSleuth-backend/src/config/database.js

const { Sequelize } = require('sequelize');

// Inicializa o Sequelize lendo as variáveis do .env (configuradas no index.js)
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        // DialectOptions pode ser necessário para conexões SSL em produção
        logging: false, // Define para true se quiser ver os comandos SQL no console
        define: {
            timestamps: true, // Adiciona createdAt e updatedAt automaticamente
            underscored: true, // Usa snake_case para nomes de colunas no DB (ex: user_id)
        }
    }
);

// Testa a conexão ao iniciar (opcional, mas bom para debug)
async function connectDB() {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexão com o PostgreSQL bem-sucedida.');
    } catch (error) {
        console.error('❌ Falha ao conectar ao PostgreSQL:', error.message);
        throw error;
    }
}

module.exports = {
    sequelize,
    connectDB
};