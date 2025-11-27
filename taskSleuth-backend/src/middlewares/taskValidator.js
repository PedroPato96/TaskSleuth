// taskSleuth-backend/src/middlewares/taskValidator.js

const { Task } = require('../models/Task'); // Importa o modelo Task para acessar os status válidos

// Status válidos definidos no Modelo Task (no Sequelize)
const VALID_STATUSES = ['Pendente', 'Em Andamento', 'Concluída']; 

module.exports = (req, res, next) => {
    // Para operações CREATE (POST) e UPDATE (PUT)
    const { title, description, due_date, status } = req.body;
    const errors = [];

    // --- 1. Validação do Título (Obrigatório) ---
    if (!title || title.trim().length === 0) {
        errors.push('O título da tarefa é obrigatório.');
    } else if (title.trim().length < 5) {
        errors.push('O título deve ter no mínimo 5 caracteres.');
    }

    // --- 2. Validação do Status ---
    if (status && !VALID_STATUSES.includes(status)) {
        errors.push(`Status inválido. Status permitidos: ${VALID_STATUSES.join(', ')}.`);
    }

    // --- 3. Validação da Data (Formato Simples) ---
    // Verifica se a data foi fornecida e se é um formato de data válido (YYYY-MM-DD)
    if (due_date) {
        // Regex simples para formato ISO Date (pode ser mais robusto)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/; 
        if (!dateRegex.test(due_date)) {
            errors.push('Formato de data de vencimento inválido. Use YYYY-MM-DD.');
        }
    }
    
    // Se houver erros, retorna 400 Bad Request
    if (errors.length > 0) {
        return res.status(400).json({ 
            message: 'Erro de validação.',
            errors: errors 
        });
    }

    return next(); // Validação bem-sucedida, prossegue
};