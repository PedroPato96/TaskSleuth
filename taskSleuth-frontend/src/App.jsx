// taskSleuth-frontend/src/App.jsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext'; 
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TaskListPage from './pages/TaskListPage';

// Componente Wrapper para Rotas Protegidas
const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useAuth();
    
    // Mostra um carregador ou componente de fallback enquanto verifica o token
    if (loading) {
        return <div>Verificando autenticação...</div>; 
    }

    // Se autenticado, renderiza o componente filho
    // Caso contrário, redireciona para a página de Login
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

const App = () => {
    return (
        <Router>
            {/* O AuthProvider envolve a aplicação inteira para fornecer o contexto de autenticação */}
            <AuthProvider>
                <div className="app-container">
                    <Routes>
                        
                        {/* Rotas Públicas (Acesso Livre) */}
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        
                        {/* Rota Inicial: Redireciona para /tasks */}
                        <Route path="/" element={<Navigate to="/tasks" replace />} />

                        {/* Rotas Protegidas: Usam o <ProtectedRoute /> */}
                        <Route element={<ProtectedRoute />}>
                            {/* Requisito: Apenas usuários autenticados podem ver a lista de tarefas */}
                            <Route path="/tasks" element={<TaskListPage />} />
                        </Route>

                        {/* Rota de fallback para 404 */}
                        <Route path="*" element={<h1>404 | Página não encontrada</h1>} />

                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    );
};

export default App;