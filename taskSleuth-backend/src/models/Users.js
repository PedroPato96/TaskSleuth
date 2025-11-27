// taskSleuth-backend/src/models/User.js

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true, // Garante que não haja dois usuários com o mesmo nome
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    // Você pode adicionar email, nome, etc.
});

// Nota: A senha será hasheada usando bcryptjs no AuthController antes de ser salva.

module.exports = User;