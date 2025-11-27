// taskSleuth-frontend/src/api/api.js

import axios from 'axios';

// URL base do seu backend (onde o Node/Express está rodando)
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Interceptor de Requisição:
 * Adiciona o token JWT do localStorage a todas as requisições que saem.
 */
api.interceptors.request.use(
    (config) => {
        // Pega o token do armazenamento local
        const token = localStorage.getItem('taskSleuth_token');
        
        if (token) {
            // Se houver token, injeta no cabeçalho como 'Bearer <token>'
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Interceptor de Resposta (Opcional, mas útil):
 * Trata erros globais, como 401 Unauthorized (token expirado).
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response ? error.response.status : null;
        
        if (status === 401 && error.response.config.url !== '/auth/login') {
            // Se receber 401 em uma rota protegida (e não for o login inicial),
            // significa que o token expirou. Redirecionar para o login.
            localStorage.removeItem('taskSleuth_token');
            // window.location.href = '/login'; // Descomente em um ambiente real com roteador
        }
        
        return Promise.reject(error);
    }
);

export default api;