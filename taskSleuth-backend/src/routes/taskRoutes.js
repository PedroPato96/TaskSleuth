// taskSleuth-backend/src/routes/taskRoutes.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth'); // Middleware JWT para proteção (Controle de Acesso)
const taskController = require('../controllers/TaskController');
const taskValidator = require('../middlewares/taskValidator'); // Middleware de Validação Backend

// 1. Aplica o middleware JWT a TODAS as rotas de tarefas definidas abaixo.
// Isso garante que apenas usuários autenticados possam prosseguir.
router.use(authMiddleware);

// --- Rotas de Tarefas (CRUD Completo) ---

// CREATE: POST /api/tasks
// A validação é aplicada ANTES da criação no controller.
router.post('/', taskValidator, taskController.createTask);

// READ: GET /api/tasks
// Listagem com suporte a Filtros, Pesquisa e Paginação.
router.get('/', taskController.listTasks);

// UPDATE: PUT /api/tasks/:id
// A validação é aplicada ANTES da atualização no controller.
router.put('/:id', taskValidator, taskController.updateTask);

// DELETE: DELETE /api/tasks/:id
router.delete('/:id', taskController.deleteTask);

module.exports = router;