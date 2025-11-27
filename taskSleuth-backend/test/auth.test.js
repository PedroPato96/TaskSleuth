// taskSleuth-backend/test/auth.test.js

const request = require('supertest');
const app = require('../index'); // Importa a instância do Express que exportamos no index.js
const User = require('../src/models/User'); // Importa o modelo User para manipulação de DB

// Dados de teste
const testUser = {
    username: 'testuser',
    password: 'password123',
};

// --- Configuração dos Testes ---

// Antes de cada bloco de testes, limpa o DB
beforeAll(async () => {
    // Apaga todas as entradas do modelo User para garantir que o teste comece limpo
    await User.destroy({ where: {}, truncate: true }); 
});

// Após todos os testes, limpa o DB novamente
afterAll(async () => {
    await User.destroy({ where: {}, truncate: true });
});


// -----------------------------------------------------------------
// A. Testes de REGISTRO (POST /api/auth/register)
// -----------------------------------------------------------------
describe('POST /api/auth/register', () => {

    it('1. deve registrar um novo usuário com sucesso e retornar um token', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        // Verifica o Status Code 201 (Created)
        expect(response.statusCode).toBe(201);
        
        // Verifica se a resposta contém o token e os dados básicos do usuário
        expect(response.body).toHaveProperty('token');
        expect(response.body.user.username).toBe(testUser.username);

        // Verifica se o usuário foi realmente salvo no DB
        const userInDB = await User.findOne({ where: { username: testUser.username } });
        expect(userInDB).not.toBeNull();
    });

    it('2. deve retornar 409 se tentar registrar um usuário com username já existente', async () => {
        // Tenta registrar o mesmo usuário do teste 1
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        // Verifica o Status Code 409 (Conflict)
        expect(response.statusCode).toBe(409);
        expect(response.body.error).toBe('Nome de usuário já está em uso.');
    });

    it('3. deve retornar 400 se faltar username ou password', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({ username: 'missing_pass' }); // Falta a senha

        expect(response.statusCode).toBe(400);
        expect(response.body.error).toBe('Username e senha são obrigatórios.');
    });
});


// -----------------------------------------------------------------
// B. Testes de LOGIN (POST /api/auth/login)
// -----------------------------------------------------------------
describe('POST /api/auth/login', () => {
    
    // O usuário 'testuser' já está registrado do bloco anterior
    it('4. deve fazer login com sucesso e retornar um token', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send(testUser);

        // Verifica o Status Code 200 (OK)
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('token');
        expect(response.body.user.username).toBe(testUser.username);
    });

    it('5. deve retornar 401 para senha incorreta', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ username: testUser.username, password: 'wrong_password' });

        // Verifica o Status Code 401 (Unauthorized)
        expect(response.statusCode).toBe(401);
        expect(response.body.error).toBe('Credenciais inválidas.');
    });
    
    it('6. deve retornar 401 para usuário inexistente', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ username: 'non_existent_user', password: 'any_password' });

        expect(response.statusCode).toBe(401);
        expect(response.body.error).toBe('Credenciais inválidas.');
    });
});