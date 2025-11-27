// taskSleuth-frontend/src/components/tasks/TaskCard.jsx

import React from 'react';

const getStatusColor = (status) => {
    switch (status) {
        case 'Concluída':
            return 'green';
        case 'Em Andamento':
            return 'blue';
        case 'Pendente':
        default:
            return 'red';
    }
};

const TaskCard = ({ task, onUpdateStatus, onEdit, onDelete }) => {
    const statusColor = getStatusColor(task.status);
    const formattedDueDate = task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : 'Sem Prazo';

    return (
        <div className="task-card" style={{ borderLeft: `5px solid ${statusColor}` }}>
            
            {/* 1. Cabeçalho e Título */}
            <div className="task-header">
                <h3 className="task-title">{task.title}</h3>
                <span 
                    className="task-status" 
                    style={{ backgroundColor: statusColor, color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8em' }}
                >
                    {task.status}
                </span>
            </div>

            {/* 2. Descrição e Detalhes */}
            <p className="task-description">{task.description}</p>
            <p className="task-due-date">
                **Vencimento:** {formattedDueDate}
            </p>
            
            {/* 3. Ações (CRUD) */}
            <div className="task-actions">
                
                {/* Botão para mudar status (ex: para Concluída) */}
                {task.status !== 'Concluída' && (
                    <button 
                        className="btn-complete"
                        onClick={() => onUpdateStatus(task.id, 'Concluída')}
                    >
                        ✓ Concluir
                    </button>
                )}
                
                {/* Botão de Edição */}
                <button 
                    className="btn-edit" 
                    onClick={() => onEdit(task)}
                >
                    ✏️ Editar
                </button>
                
                {/* Botão de Exclusão */}
                <button 
                    className="btn-delete" 
                    onClick={() => onDelete(task.id)}
                    style={{ backgroundColor: '#dc3545', color: 'white' }}
                >
                    🗑️ Excluir
                </button>
            </div>
            
            {/* Exibe o ID (para debug) */}
            <small style={{ color: '#aaa' }}>ID: {task.id}</small>

        </div>
    );
};

export default TaskCard;