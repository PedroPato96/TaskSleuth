// taskSleuth-backend/index.js

require('dotenv').config(); // 1. Carrega variáveis de ambiente do .env
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./src/config/database'); // Importa a instância do Sequelize
const authRoutes = require('./src/routes/authRoutes');
const taskRoutes = require('./src/routes/taskRoutes');

// Importa os modelos para garantir que o sequelize.sync() os encontre
require('./src/models/Users.js');
require('./src/models/Task.js'); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares Globais ---
app.use(cors()); // Permite que o Frontend (React) acesse esta API
app.use(express.json()); // Habilita o Express a ler payloads JSON nas requisições

// --- Rotas da Aplicação ---
// Rotas de Autenticação: Acesso público
app.use('/api/auth', authRoutes); 

// Rotas de Tarefas: Acesso protegido por JWT (o middleware está dentro de taskRoutes.js)
app.use('/api/tasks', taskRoutes); 

// --- Inicialização do Servidor e Conexão com DB ---
async function startServer() {
    try {
        // Autentica a conexão com o PostgreSQL
        await sequelize.authenticate();
        
        // Sincroniza os modelos (cria as tabelas User e Task se não existirem)
        // Use { force: true } APENAS para desenvolvimento, pois apaga dados existentes!
        await sequelize.sync({ force: false }); 
        
        console.log('✅ Conexão com o PostgreSQL estabelecida e modelos sincronizados.');

        app.listen(PORT, () => {
            console.log(`⚡️ TaskSleuth Backend rodando na porta ${PORT}`);
            console.log(`Rotas de API disponíveis em http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('❌ Erro Fatal ao iniciar o servidor:', error.message);
        process.exit(1);
    }
}

// Inicia a aplicação
startServer();

// Exporta o app para o Jest/Supertest (Requisito de Testes Unitários)
module.exports = app;