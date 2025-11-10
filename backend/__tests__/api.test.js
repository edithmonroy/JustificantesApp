const request = require('supertest');
const app = require('../index');

describe('Auth and API flow', () => {
  let token = null;
  const user = { username: 'testuser', password: 'password123' };

  it('registers a user', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('creates a justificante with token', async () => {
    const res = await request(app)
      .post('/api/justificantes')
      .set('Authorization', `Bearer ${token}`)
      .send({ nombre: 'Alumno', fecha: '2025-11-01', motivo: 'Cita médica' });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  it('gets justificantes for user', async () => {
    const res = await request(app)
      .get('/api/justificantes')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
