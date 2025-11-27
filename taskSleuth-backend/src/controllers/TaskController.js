// taskSleuth-backend/src/controllers/TaskController.js

const { Op } = require('sequelize'); // Usado para a operação OR na pesquisa
const Task = require('../models/Task.js'); // 🔑 CORREÇÃO VERIFICADA
const User = require('../models/Users.js'); // 🔑 CORREÇÃO VERIFICADA

// Função auxiliar para encontrar a tarefa de um usuário específico
const findUserTask = async (taskId, userId) => {
    return Task.findOne({
        where: { id: taskId, user_id: userId }, // Chave de segurança: id E user_id
    });
};

// 1. CRIAR Tarefa (POST /api/tasks)
exports.createTask = async (req, res) => {
    const { title, description, due_date, status } = req.body;
    
    try {
        const newTask = await Task.create({
            title,
            description,
            due_date,
            status,
            user_id: req.userId,
        });

        return res.status(201).json(newTask);
    } catch (error) {
        console.error('Erro ao criar tarefa:', error);
        return res.status(500).json({ error: 'Erro interno ao criar a tarefa.' });
    }
};

// 2. LER Tarefas (GET /api/tasks) - Listagem, Filtros, Pesquisa, Paginação
exports.listTasks = async (req, res) => {
    // Captura os parâmetros de consulta
    const { page = 1, limit = 10, status, search } = req.query;
    
    // Converte para números inteiros
    const parsedLimit = parseInt(limit, 10);
    const offset = (parseInt(page, 10) - 1) * parsedLimit;
    
    // Cláusula WHERE base
    let whereClause = {
        user_id: req.userId,
    };

    // Aplica Filtro por Status
    if (status && ['Pendente', 'Em Andamento', 'Concluída'].includes(status)) {
        whereClause.status = status;
    }

    // Aplica Pesquisa por Título ou Descrição
    if (search) {
        whereClause[Op.or] = [
            { title: { [Op.iLike]: `%${search}%` } }, 
            { description: { [Op.iLike]: `%${search}%` } },
        ];
    }

    try {
        // Encontra os dados e conta o total para a paginação
        const result = await Task.findAndCountAll({
            where: whereClause,
            limit: parsedLimit,
            offset: offset,
            order: [['due_date', 'ASC'], ['id', 'DESC']],
        });
        
        // Retorna a lista de tarefas e metadados de paginação
        return res.json({
            tasks: result.rows,
            totalItems: result.count,
            totalPages: Math.ceil(result.count / parsedLimit),
            currentPage: parseInt(page, 10),
        });

    } catch (error) {
        console.error('Erro ao listar tarefas:', error);
        return res.status(500).json({ error: 'Erro interno ao listar tarefas.' });
    }
};

// 3. ATUALIZAR Tarefa (PUT /api/tasks/:id)
exports.updateTask = async (req, res) => {
    const taskId = req.params.id;
    const updateData = req.body;

    try {
        const task = await findUserTask(taskId, req.userId); // Verifica Controle de Acesso
        
        if (!task) {
            return res.status(404).json({ error: 'Tarefa não encontrada ou acesso negado.' });
        }

        const updatedTask = await task.update(updateData);

        return res.json(updatedTask);
    } catch (error) {
        console.error('Erro ao atualizar tarefa:', error);
        return res.status(500).json({ error: 'Erro interno ao atualizar a tarefa.' });
    }
};

// 4. DELETAR Tarefa (DELETE /api/tasks/:id)
exports.deleteTask = async (req, res) => {
    const taskId = req.params.id;

    try {
        const deletedRows = await Task.destroy({
            where: { 
                id: taskId,
                user_id: req.userId // 🔑 Chave de segurança: só permite deletar a própria tarefa
            }
        });

        if (deletedRows === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada ou acesso negado.' });
        }
        
        return res.status(204).send(); 
    } catch (error) {
        console.error('Erro ao deletar tarefa:', error);
        return res.status(500).json({ error: 'Erro interno ao deletar a tarefa.' });
    }
};