// taskSleuth-frontend/src/pages/LoginPage.jsx

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; 

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoginError(''); // Limpa erros anteriores

        if (!username || !password) {
            setLoginError('Preencha todos os campos.');
            return;
        }

        try {
            await login(username, password);
            // Redireciona para a lista de tarefas após o login bem-sucedido
            navigate('/tasks'); 
        } catch (error) {
            // Captura o erro da API (Ex: Credenciais inválidas)
            const message = error.response?.data?.error || 'Erro ao tentar logar. Tente novamente.';
            setLoginError(message);
        }
    };

    return (
        <div className="auth-container">
            <h2>🔎 TaskSleuth Login</h2>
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
                    <label htmlFor="password">Senha</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {loginError && <p className="error-message" style={{ color: 'red' }}>{loginError}</p>}

                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Entrando...' : 'Entrar'}
                </button>
            </form>
            
            <p className="switch-auth">
                Não tem conta? <Link to="/register">Crie uma aqui.</Link>
            </p>
        </div>
    );
};

export default LoginPage;