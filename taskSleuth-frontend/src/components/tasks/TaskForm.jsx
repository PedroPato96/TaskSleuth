// taskSleuth-frontend/src/components/tasks/TaskForm.jsx

import React, { useState, useEffect } from 'react';

const initialTaskState = {
    title: '',
    description: '',
    due_date: '',
    status: 'Pendente',
};

// Status válidos (devem refletir o ENUM do backend)
const VALID_STATUSES = ['Pendente', 'Em Andamento', 'Concluída'];

const TaskForm = ({ taskToEdit, onSave, onCancel }) => {
    // 1. Gerenciamento do Estado do Formulário e Erros
    const [task, setTask] = useState(initialTaskState);
    const [errors, setErrors] = useState({});
    const isEditing = !!taskToEdit;

    // 2. Efeito para preencher o formulário se estiver em modo de edição
    useEffect(() => {
        if (taskToEdit) {
            // Garante que a data seja formatada para o input type="date" (YYYY-MM-DD)
            const formattedDate = taskToEdit.due_date ? 
                                new Date(taskToEdit.due_date).toISOString().split('T')[0] : 
                                '';
            setTask({ 
                ...taskToEdit, 
                due_date: formattedDate 
            });
        } else {
            setTask(initialTaskState);
        }
    }, [taskToEdit]);

    // 3. Validação Frontend
    const validate = () => {
        let tempErrors = {};
        let isValid = true;

        if (!task.title || task.title.trim().length < 5) {
            tempErrors.title = 'O título é obrigatório e deve ter no mínimo 5 caracteres.';
            isValid = false;
        }

        // Validação de Data (Opcional: checar se a data não é passada)
        if (task.due_date) {
            const today = new Date().toISOString().split('T')[0];
            if (task.due_date < today) {
                 // tempErrors.due_date = 'A data de vencimento não pode ser passada.';
                 // isValid = false;
            }
        }

        setErrors(tempErrors);
        return isValid;
    };

    // 4. Manipulação de Mudanças no Formulário
    const handleChange = (e) => {
        const { name, value } = e.target;
        setTask(prevTask => ({ ...prevTask, [name]: value }));
        
        // Limpar o erro ao digitar
        if (errors[name]) {
            setErrors(prevErrors => ({ ...prevErrors, [name]: '' }));
        }
    };

    // 5. Manipulação do Envio
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (validate()) {
            onSave(task); // Chama a função de salvar no componente pai (TaskListPage)
        }
    };

    return (
        <div className="task-form-container">
            <h3>{isEditing ? 'Editar Tarefa' : 'Criar Nova Tarefa'}</h3>
            <form onSubmit={handleSubmit} className="task-form">
                
                {/* Título */}
                <div className="form-group">
                    <label htmlFor="title">Título *</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={task.title}
                        onChange={handleChange}
                        className={errors.title ? 'input-error' : ''}
                    />
                    {errors.title && <p className="error-message">{errors.title}</p>}
                </div>

                {/* Descrição */}
                <div className="form-group">
                    <label htmlFor="description">Descrição</label>
                    <textarea
                        id="description"
                        name="description"
                        value={task.description}
                        onChange={handleChange}
                    />
                </div>

                {/* Data de Vencimento */}
                <div className="form-group">
                    <label htmlFor="due_date">Data de Vencimento</label>
                    <input
                        type="date"
                        id="due_date"
                        name="due_date"
                        value={task.due_date}
                        onChange={handleChange}
                        className={errors.due_date ? 'input-error' : ''}
                    />
                    {errors.due_date && <p className="error-message">{errors.due_date}</p>}
                </div>

                {/* Status (Apenas na edição) */}
                {isEditing && (
                    <div className="form-group">
                        <label htmlFor="status">Status</label>
                        <select
                            id="status"
                            name="status"
                            value={task.status}
                            onChange={handleChange}
                        >
                            {VALID_STATUSES.map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Botões de Ação */}
                <div className="form-actions">
                    <button type="submit" className="btn-primary">
                        {isEditing ? 'Salvar Alterações' : 'Criar Tarefa'}
                    </button>
                    <button type="button" onClick={onCancel} className="btn-secondary">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TaskForm;