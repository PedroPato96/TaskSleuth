// taskSleuth-backend/src/models/Task.js

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./Users.js'); // Importa o modelo User para a relação

const Task = sequelize.define('Task', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    title: {
        type: DataTypes.STRING(255), // Limite de 255 caracteres
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT, // Para textos longos
        allowNull: true,
    },
    due_date: {
        type: DataTypes.DATEONLY, // Armazena apenas a data (Ex: '2025-12-31')
        allowNull: true,
    },
    status: {
        // Usa ENUM para garantir que apenas valores válidos sejam inseridos
        type: DataTypes.ENUM('Pendente', 'Em Andamento', 'Concluída'),
        allowNull: false,
        defaultValue: 'Pendente',
    },
});

// --- Definição da Relação (Autorização/Controle de Acesso) ---
// Relação 1:N: Um Usuário tem Muitas Tarefas (One-to-Many)
User.hasMany(Task, {
    foreignKey: 'user_id', // Chave estrangeira criada na tabela 'tasks'
    onDelete: 'CASCADE',   // Se o usuário for deletado, todas as suas tarefas também são
    as: 'tasks'            // Alias para consultas
});
Task.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

module.exports = Task;