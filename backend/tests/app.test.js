const request = require('supertest');
const app = require('../backend/src/server');

describe('API Health Check', () => {
    test('GET /api/health should return 200', async () => {
        const response = await request(app)
            .get('/api/health')
            .expect(200);

        expect(response.body.status).toBe('OK');
        expect(response.body.version).toBe('1.0.0');
    });
});

describe('Authentication API', () => {
    test('POST /api/auth/register should work with valid data', async () => {
        const userData = {
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123'
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(userData)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.user.email).toBe(userData.email);
        expect(response.body.data.token).toBeDefined();
    });

    test('POST /api/auth/login should work with valid credentials', async () => {
        const loginData = {
            email: 'test@example.com',
            password: 'password123'
        };

        const response = await request(app)
            .post('/api/auth/login')
            .send(loginData)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.token).toBeDefined();
    });
});
