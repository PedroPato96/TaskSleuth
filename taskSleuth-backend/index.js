// taskSleuth-backend/index.js (CÓDIGO CORRETO DO BACKEND)

require('dotenv').config(); // 1. Carrega variáveis de ambiente do .env
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./src/config/database'); // Importa a instância do Sequelize
const authRoutes = require('./src/routes/authRoutes');
const taskRoutes = require('./src/routes/taskRoutes');

// Importa os modelos para que o Sequelize os encontre e crie as tabelas
require('./src/models/Users.js'); 
require('./src/models/Task.js'); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares Globais ---
app.use(cors()); // Permite que o Frontend (React) acesse a API
app.use(express.json()); // Habilita o Express a ler payloads JSON nas requisições

// --- Rotas da Aplicação ---
app.use('/api/auth', authRoutes); 
app.use('/api/tasks', taskRoutes); 

// --- Inicialização do Servidor e Conexão com DB ---
async function startServer() {
    try {
        await sequelize.authenticate();
        await sequelize.sync({ force: false }); 
        
        console.log('✅ Conexão com o PostgreSQL estabelecida e modelos sincronizados.');

        app.listen(PORT, () => {
            console.log(`⚡️ TaskSleuth Backend rodando na porta ${PORT}`);
            console.log(`Rotas de API disponíveis em http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('❌ Erro Fatal ao iniciar o servidor:', error.message);
        console.error('Verifique as credenciais do DB no seu arquivo .env.');
        process.exit(1);
    }
}

// Inicia a aplicação
startServer();

// Exporta o app para o Jest/Supertest
module.exports = app;