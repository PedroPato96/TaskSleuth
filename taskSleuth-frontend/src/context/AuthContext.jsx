// taskSleuth-frontend/src/context/AuthContext.js

import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import api from '../api/api'; // Instância do Axios
// Não criamos um authApi.js, então usamos a rota diretamente
const AUTH_ENDPOINT = '/auth'; 

// 1. Criação do Contexto
const AuthContext = createContext();

// Função que simplifica o consumo do contexto
export const useAuth = () => useContext(AuthContext);

// 2. Provedor de Autenticação
export const AuthProvider = ({ children }) => {
    // Inicializa o estado com o token do localStorage, se existir
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 3. Efeito para carregar o estado ao iniciar a aplicação
    useEffect(() => {
        const token = localStorage.getItem('taskSleuth_token');
        if (token) {
            // Em um sistema real, você faria uma chamada para /api/auth/me
            // para validar o token no backend e obter os dados do usuário.
            // Aqui, apenas assumimos que o token garante o login.
            setUser({ loggedIn: true }); 
        }
        setLoading(false);
    }, []);

    // 4. Funções de Autenticação
    
    // Função de Login: Chama a API de Login e salva o token
    const login = async (username, password) => {
        setLoading(true);
        try {
            const response = await api.post(`${AUTH_ENDPOINT}/login`, { username, password });
            
            const { token, user: userData } = response.data;
            
            localStorage.setItem('taskSleuth_token', token); // Salva o token
            setUser(userData); // Define o usuário no estado
            setLoading(false);
            return true;
        } catch (error) {
            setLoading(false);
            throw error; // Propaga o erro (ex: credenciais inválidas)
        }
    };

    // Função de Registro: Chama a API de Registro e faz login automático
    const register = async (username, password) => {
         setLoading(true);
        try {
            const response = await api.post(`${AUTH_ENDPOINT}/register`, { username, password });
            
            const { token, user: userData } = response.data;
            
            localStorage.setItem('taskSleuth_token', token); 
            setUser(userData);
            setLoading(false);
            return true;
        } catch (error) {
            setLoading(false);
            throw error; 
        }
    };

    // Função de Logout: Remove o token e limpa o estado
    const logout = () => {
        localStorage.removeItem('taskSleuth_token');
        setUser(null);
        // Redirecionamento deve ser feito no componente (ex: App.jsx/Router)
    };

    // O useMemo evita recriações desnecessárias do objeto de contexto
    const contextValue = useMemo(() => ({
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
    }), [user, loading]);

    // 5. Renderização do Provedor
    if (loading) {
        // Exibe um carregador enquanto verifica o token no localStorage
        return <div>Carregando autenticação...</div>; 
    }

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};