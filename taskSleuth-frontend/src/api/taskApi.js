// taskSleuth-frontend/src/api/taskApi.js

import api from './api';

const TASKS_ENDPOINT = '/tasks';

/**
 * LÊ as tarefas com filtros, pesquisa e paginação.
 * @param {object} params - Inclui page, limit, status (filtro), search (pesquisa).
 */
export const fetchTasks = async (params = {}) => {
    try {
        // Envia os parâmetros como query strings (?page=1&limit=10&status=Pendente)
        const response = await api.get(TASKS_ENDPOINT, { params });
        return response.data; // Contém: tasks, totalItems, totalPages, currentPage
    } catch (error) {
        throw error;
    }
};

/**
 * CRIA uma nova tarefa.
 * @param {object} taskData - { title, description, due_date, status }
 */
export const createTask = async (taskData) => {
    try {
        const response = await api.post(TASKS_ENDPOINT, taskData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * ATUALIZA uma tarefa existente.
 * @param {number} id - ID da tarefa a ser atualizada.
 * @param {object} updateData - Dados a serem modificados.
 */
export const updateTask = async (id, updateData) => {
    try {
        const response = await api.put(`${TASKS_ENDPOINT}/${id}`, updateData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * DELETA uma tarefa.
 * @param {number} id - ID da tarefa a ser deletada.
 */
export const deleteTask = async (id) => {
    try {
        // O Express retornará 204 No Content, por isso, não precisamos de response.data
        await api.delete(`${TASKS_ENDPOINT}/${id}`);
        return true;
    } catch (error) {
        throw error;
    }
};

// Se houver necessidade, você pode adicionar fetchTaskById
// export const fetchTaskById = async (id) => { /* ... */ };