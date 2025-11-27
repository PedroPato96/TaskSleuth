// taskSleuth-backend/test/task.test.js

const request = require('supertest');
const app = require('../index'); 
const Task = require('../src/models/Task');
const User = require('../src/models/User');

// --- Variáveis de Teste Globais ---
let authToken; // O JWT para requisições autenticadas
let testUserId;
let createdTaskId; // ID da tarefa criada para ser usado em UPDATE/DELETE

const testUser = {
    username: 'testusertask',
    password: 'securepassword123',
};

const newTaskData = {
    title: 'Tarefa de Teste CRUD',
    description: 'Descrição detalhada para pesquisa',
    due_date: '2025-12-31',
    status: 'Pendente',
};

// --- Configuração: Obter Token e Setup Inicial ---
beforeAll(async () => {
    // 1. Limpar DB
    await Task.destroy({ where: {}, truncate: true });
    await User.destroy({ where: {}, truncate: true });

    // 2. Registrar e Logar o Usuário para obter o Token
    await request(app).post('/api/auth/register').send(testUser);
    
    const loginResponse = await request(app).post('/api/auth/login').send(testUser);
    
    authToken = `Bearer ${loginResponse.body.token}`;
    testUserId = loginResponse.body.user.id;
    
    // 3. Criar tarefas adicionais para testes de LISTAGEM, FILTRO e PAGINAÇÃO
    await Task.create({ title: 'Tarefa Antiga', status: 'Concluída', user_id: testUserId, due_date: '2025-01-01' });
    await Task.create({ title: 'Tarefa Filtro Pendente', status: 'Pendente', user_id: testUserId, due_date: '2025-02-01' });
    await Task.create({ title: 'Tarefa de Pesquisa', description: 'Buscar por palavra chave', status: 'Em Andamento', user_id: testUserId, due_date: '2025-03-01' });
});

afterAll(async () => {
    // Limpar o DB após todos os testes
    await Task.destroy({ where: {}, truncate: true });
    await User.destroy({ where: {}, truncate: true });
});


// -----------------------------------------------------------------
// A. Testes de SEGURANÇA (Autorização JWT)
// -----------------------------------------------------------------
describe('Segurança e Autorização (/api/tasks)', () => {
    it('1. deve retornar 401 se tentar acessar o CRUD sem um token JWT', async () => {
        const response = await request(app).get('/api/tasks'); // Sem header Authorization

        expect(response.statusCode).toBe(401);
        expect(response.body.error).toContain('Token não fornecido');
    });
});


// -----------------------------------------------------------------
// B. Testes de CREATE (POST /api/tasks)
// -----------------------------------------------------------------
describe('POST /api/tasks', () => {
    it('2. deve criar uma nova tarefa com sucesso para o usuário autenticado', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .set('Authorization', authToken)
            .send(newTaskData);

        expect(response.statusCode).toBe(201);
        expect(response.body).toHaveProperty('id');
        expect(response.body.title).toBe(newTaskData.title);
        expect(response.body.user_id).toBe(testUserId); // Verifica Controle de Acesso
        
        createdTaskId = response.body.id; // Salva o ID para testes subsequentes
    });

    it('3. deve retornar 400 se a validação backend falhar (título faltando)', async () => {
        const invalidData = { description: 'Faltando título' };
        
        const response = await request(app)
            .post('/api/tasks')
            .set('Authorization', authToken)
            .send(invalidData);

        expect(response.statusCode).toBe(400);
        expect(response.body.errors).toContain('O título da tarefa é obrigatório.');
    });
});


// -----------------------------------------------------------------
// C. Testes de READ (GET /api/tasks) - Listagem, Filtros, Pesquisa, Paginação
// -----------------------------------------------------------------
describe('GET /api/tasks (Listagem Avançada)', () => {
    
    it('4. deve listar todas as 4 tarefas criadas pelo usuário de teste', async () => {
        const response = await request(app)
            .get('/api/tasks?limit=10')
            .set('Authorization', authToken);

        expect(response.statusCode).toBe(200);
        expect(response.body.tasks.length).toBe(4);
        expect(response.body.totalItems).toBe(4);
        expect(response.body.totalPages).toBe(1);
    });
    
    it('5. deve listar apenas tarefas com status "Pendente" (Filtro)', async () => {
        const response = await request(app)
            .get('/api/tasks?status=Pendente')
            .set('Authorization', authToken);

        expect(response.statusCode).toBe(200);
        expect(response.body.tasks.length).toBe(2); // Inclui a tarefa criada no teste 2 + a tarefa de setup
        expect(response.body.tasks[0].status).toBe('Pendente');
    });
    
    it('6. deve encontrar tarefas usando a Pesquisa por descrição', async () => {
        const response = await request(app)
            .get('/api/tasks?search=palavra chave') // Busca pela descrição 'Buscar por palavra chave'
            .set('Authorization', authToken);

        expect(response.statusCode).toBe(200);
        expect(response.body.tasks.length).toBe(1); 
        expect(response.body.tasks[0].title).toBe('Tarefa de Pesquisa');
    });
    
    it('7. deve aplicar Paginação corretamente (limit=2, page=2)', async () => {
        const response = await request(app)
            .get('/api/tasks?limit=2&page=2')
            .set('Authorization', authToken);

        expect(response.statusCode).toBe(200);
        expect(response.body.tasks.length).toBe(2); // Retorna 2 itens
        expect(response.body.totalItems).toBe(4);   // O total deve ser 4
        expect(response.body.currentPage).toBe(2);
    });
});


// -----------------------------------------------------------------
// D. Testes de UPDATE e DELETE
// -----------------------------------------------------------------
describe('PUT e DELETE /api/tasks/:id', () => {
    
    it('8. deve atualizar o status de uma tarefa existente (UPDATE)', async () => {
        const updateData = { status: 'Concluída' };

        const response = await request(app)
            .put(`/api/tasks/${createdTaskId}`)
            .set('Authorization', authToken)
            .send(updateData);

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('Concluída');

        // Garante que o usuário não pode atualizar a tarefa de outro usuário (se houvesse um)
    });

    it('9. deve retornar 404/Acesso Negado se tentar deletar uma tarefa inexistente', async () => {
        const nonExistentId = 9999;
        
        const response = await request(app)
            .delete(`/api/tasks/${nonExistentId}`)
            .set('Authorization', authToken);

        expect(response.statusCode).toBe(404);
        expect(response.body.error).toContain('acesso negado');
    });

    it('10. deve deletar a tarefa com sucesso (DELETE)', async () => {
        const response = await request(app)
            .delete(`/api/tasks/${createdTaskId}`)
            .set('Authorization', authToken);

        expect(response.statusCode).toBe(204); // No Content
        
        // Verifica se a tarefa sumiu do DB
        const check = await Task.findByPk(createdTaskId);
        expect(check).toBeNull();
    });
});