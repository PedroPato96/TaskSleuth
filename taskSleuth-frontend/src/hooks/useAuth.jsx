// taskSleuth-frontend/src/hooks/useAuth.js

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext'; // Importa o Contexto criado

/**
 * Hook customizado para fácil acesso ao contexto de autenticação.
 * Ele encapsula a chamada do useContext e garante que o contexto seja usado dentro do provedor.
 */
export const useAuth = () => {
    const context = useContext(AuthContext);

    // Garante que o hook seja usado dentro de um <AuthProvider>
    if (context === undefined) {
        throw new Error('useAuth deve ser usado dentro de um AuthProvider');
    }

    return context;
};