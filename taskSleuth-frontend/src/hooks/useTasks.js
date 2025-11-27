// taskSleuth-frontend/src/hooks/useTasks.js

import { useState, useCallback } from 'react';
import * as taskApi from '../api/taskApi'; // Importa todas as funções CRUD da API

/**
 * Hook customizado para gerenciar o estado e as operações CRUD das Tarefas.
 */
export const useTasks = () => {
    // Estado principal para armazenar a lista de tarefas e metadados de paginação
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        limit: 10,
    });

    // Função que carrega as tarefas, aceitando filtros, pesquisa e paginação
    const fetchTasks = useCallback(async (params = {}) => {
        setLoading(true);
        setError(null);
        try {
            const { tasks, totalItems, totalPages, currentPage, limit } = await taskApi.fetchTasks(params);
            
            setTasks(tasks);
            setPagination({ totalItems, totalPages, currentPage, limit: params.limit || 10 });
            
        } catch (err) {
            setError('Falha ao carregar tarefas. Verifique sua conexão ou autenticação.');
        } finally {
            setLoading(false);
        }
    }, []); // Dependências vazias: a função é estável

    // Função CRUD: Criação
    const addTask = useCallback(async (taskData) => {
        try {
            setLoading(true);
            const newTask = await taskApi.createTask(taskData);
            
            // Adiciona a nova tarefa ao topo da lista local
            setTasks(prevTasks => [newTask, ...prevTasks]);
            setLoading(false);
            return true;
        } catch (err) {
            setError('Falha ao criar tarefa.');
            setLoading(false);
            return false;
        }
    }, []);

    // Função CRUD: Atualização
    const updateTask = useCallback(async (id, updateData) => {
        try {
            setLoading(true);
            const updatedTask = await taskApi.updateTask(id, updateData);
            
            // Atualiza a lista local com a tarefa modificada
            setTasks(prevTasks => 
                prevTasks.map(task => 
                    task.id === id ? updatedTask : task
                )
            );
            setLoading(false);
            return true;
        } catch (err) {
            setError('Falha ao atualizar tarefa.');
            setLoading(false);
            return false;
        }
    }, []);

    // Função CRUD: Exclusão
    const removeTask = useCallback(async (id) => {
        try {
            setLoading(true);
            await taskApi.deleteTask(id);
            
            // Remove a tarefa da lista local
            setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
            setLoading(false);
            return true;
        } catch (err) {
            setError('Falha ao deletar tarefa.');
            setLoading(false);
            return false;
        }
    }, []);

    return {
        tasks,
        loading,
        error,
        pagination,
        fetchTasks,
        addTask,
        updateTask,
        removeTask,
    };
};