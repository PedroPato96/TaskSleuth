// taskSleuth-frontend/src/pages/TaskListPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import TaskCard from '../components/tasks/TaskCard';
import TaskForm from '../components/tasks/TaskForm';

const VALID_STATUSES = ['Pendente', 'Em Andamento', 'Concluída'];

const TaskListPage = () => {
    const { logout } = useAuth(); // Usado para o botão de logout
    const { 
        tasks, loading, error, pagination, 
        fetchTasks, addTask, updateTask, removeTask 
    } = useTasks();

    // 1. Estado para Filtros e Pesquisa
    const [currentStatusFilter, setCurrentStatusFilter] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    
    // 2. Estado para o Modal/Formulário de Edição/Criação
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [taskToEdit, setTaskToEdit] = useState(null); // Tarefa sendo editada (null para criação)

    // 3. Função principal para buscar dados (usa useCallback para estabilidade)
    const loadTasks = useCallback((currentPage, currentFilter, currentSearch, currentLimit) => {
        fetchTasks({
            page: currentPage,
            limit: currentLimit,
            status: currentFilter,
            search: currentSearch
        });
    }, [fetchTasks]);

    // 4. Efeito para carregar tarefas sempre que filtros/pagina mude
    useEffect(() => {
        loadTasks(page, currentStatusFilter, searchQuery, limit);
    }, [page, currentStatusFilter, searchQuery, limit, loadTasks]);


    // --- Handlers de Ação de Tarefa ---

    const handleOpenCreateForm = () => {
        setTaskToEdit(null); // Garante que é um formulário de criação
        setIsFormOpen(true);
    };

    const handleSaveTask = async (taskData) => {
        let success;
        
        if (taskToEdit && taskData.id) {
            // Se houver ID, é UPDATE
            success = await updateTask(taskData.id, taskData);
        } else {
            // Se não houver ID, é CREATE
            success = await addTask(taskData);
        }

        if (success) {
            // Opcional: Recarregar a lista para ver a nova/alterada tarefa
            // loadTasks(page, currentStatusFilter, searchQuery, limit);
            setIsFormOpen(false);
        }
    };
    
    const handleEditClick = (task) => {
        setTaskToEdit(task); // Define a tarefa para edição
        setIsFormOpen(true);
    };

    const handleDeleteClick = async (taskId) => {
        if (window.confirm('Tem certeza que deseja excluir esta tarefa?')) {
            await removeTask(taskId);
            // Após deletar, recarrega a lista para manter a paginação correta
            loadTasks(page, currentStatusFilter, searchQuery, limit);
        }
    };
    
    const handleUpdateStatus = async (taskId, newStatus) => {
        await updateTask(taskId, { status: newStatus });
        // loadTasks(page, currentStatusFilter, searchQuery, limit);
    };


    // --- Renderização dos Controles ---

    const renderPagination = () => {
        if (pagination.totalPages <= 1) return null;

        const pages = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);

        return (
            <div className="pagination-controls">
                <button 
                    onClick={() => setPage(page => page - 1)} 
                    disabled={page === 1 || loading}>Anterior
                </button>
                
                {pages.map(p => (
                    <button 
                        key={p} 
                        onClick={() => setPage(p)} 
                        className={p === page ? 'active' : ''}
                        disabled={loading}
                    >
                        {p}
                    </button>
                ))}
                
                <button 
                    onClick={() => setPage(page => page + 1)} 
                    disabled={page === pagination.totalPages || loading}>Próximo
                </button>
            </div>
        );
    };

    return (
        <div className="tasklist-page-container">
            
            <header className="page-header">
                <h1>TaskSleuth - Minhas Tarefas ({pagination.totalItems} total)</h1>
                <div className="header-actions">
                    <button onClick={handleOpenCreateForm} className="btn-primary">
                        + Nova Tarefa
                    </button>
                    <button onClick={logout} className="btn-secondary">
                        Sair (Logout)
                    </button>
                </div>
            </header>

            {/* Modal/Formulário de Criação/Edição */}
            {isFormOpen && (
                <div className="modal">
                    <TaskForm 
                        taskToEdit={taskToEdit}
                        onSave={handleSaveTask}
                        onCancel={() => setIsFormOpen(false)}
                    />
                </div>
            )}
            
            <hr />

            {/* 5. Controles de Filtro e Pesquisa */}
            <div className="controls-bar">
                
                {/* Pesquisa por Título/Descrição */}
                <input
                    type="text"
                    placeholder="Buscar por título ou descrição..."
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1); // Volta para a primeira página ao pesquisar
                    }}
                    className="search-input"
                />

                {/* Filtro por Status */}
                <select 
                    value={currentStatusFilter} 
                    onChange={(e) => {
                        setCurrentStatusFilter(e.target.value);
                        setPage(1); // Volta para a primeira página ao filtrar
                    }}
                    className="filter-select"
                >
                    <option value="">Todos os Status</option>
                    {VALID_STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>
            
            {/* 6. Listagem de Tarefas */}
            <main className="task-list">
                {loading && <p>Carregando tarefas...</p>}
                {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
                
                {!loading && tasks.length === 0 && <p>Nenhuma tarefa encontrada com os filtros atuais.</p>}

                {tasks.map(task => (
                    <TaskCard 
                        key={task.id} 
                        task={task} 
                        onUpdateStatus={handleUpdateStatus}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteClick}
                    />
                ))}
            </main>
            
            {/* 7. Controles de Paginação */}
            {renderPagination()}
        </div>
    );
};

export default TaskListPage;