// taskSleuth-frontend/src/pages/RegisterPage.jsx

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; 

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [registerError, setRegisterError] = useState('');
    const { register, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setRegisterError('');

        if (!username || !password || !confirmPassword) {
            setRegisterError('Preencha todos os campos.');
            return;
        }

        if (password !== confirmPassword) {
            setRegisterError('As senhas não coincidem.');
            return;
        }
        
        if (password.length < 6) {
             setRegisterError('A senha deve ter no mínimo 6 caracteres.');
            return;
        }

        try {
            // Chama a função de registro (que também realiza o login)
            await register(username, password);
            // Redireciona após o registro/login bem-sucedido
            navigate('/tasks'); 
        } catch (error) {
            // Captura o erro da API (Ex: Nome de usuário já existe)
            const message = error.response?.data?.error || 'Erro ao tentar registrar. Tente outro nome de usuário.';
            setRegisterError(message);
        }
    };

    return (
        <div className="auth-container">
            <h2>📝 Criar Conta TaskSleuth</h2>
            <form onSubmit={handleSubmit} className="auth-form">
                
                <div className="form-group">
                    <label htmlFor="username">Usuário</label>
                    <input
                        type="text"
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="password">Senha (mín. 6 caracteres)</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirmar Senha</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>

                {registerError && <p className="error-message" style={{ color: 'red' }}>{registerError}</p>}

                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Registrando...' : 'Registrar'}
                </button>
            </form>
            
            <p className="switch-auth">
                Já tem conta? <Link to="/login">Faça Login.</Link>
            </p>
        </div>
    );
};

export default RegisterPage;