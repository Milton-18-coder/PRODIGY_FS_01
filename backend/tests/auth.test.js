import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';

const app = createApp();

const validUserPayload = {
  name: 'Alice Johnson',
  email: 'alice@example.com',
  password: 'Password@123',
  confirmPassword: 'Password@123',
};

describe('Secure User Authentication API - Integration Tests', () => {
  beforeAll(async () => {
    await connectDB(env.mongoUri);
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await disconnectDB();
  });

  it('1. Successful user registration hashes password, sets HTTP-only cookie, and returns user', async () => {
    const res = await request(app).post('/api/auth/register').send(validUserPayload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toMatchObject({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'user',
    });
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.createdAt).toBeDefined();
    expect(res.body.user.updatedAt).toBeDefined();

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const authCookie = cookies.find((c) => c.startsWith(`${env.cookieName}=`));
    expect(authCookie).toBeDefined();
    expect(authCookie).toContain('HttpOnly');

    const storedUser = await User.findOne({ email: 'alice@example.com' }).select('+password');
    expect(storedUser).not.toBeNull();
    expect(storedUser.password).not.toBe(validUserPayload.password);
    expect(storedUser.password.startsWith('$2')).toBe(true);
  });

  it('1b. Prevents privilege escalation if role=admin is passed on public registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUserPayload, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('1c. Enforces strong password and input validation on registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'weak',
      confirmPassword: 'weak',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors?.password).toBeDefined();
  });

  it('2. Duplicate email registration is rejected with 409', async () => {
    await request(app).post('/api/auth/register').send(validUserPayload);

    const dupRes = await request(app).post('/api/auth/register').send({
      ...validUserPayload,
      email: 'ALICE@example.com',
    });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
    expect(dupRes.body.message).toMatch(/already exists/i);
  });

  it('3. Successful login authenticates credentials and issues HTTP-only cookie', async () => {
    await request(app).post('/api/auth/register').send(validUserPayload);

    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.password).toBeUndefined();

    const authCookie = res.headers['set-cookie']?.find((c) =>
      c.startsWith(`${env.cookieName}=`)
    );
    expect(authCookie).toBeDefined();
    expect(authCookie).toContain('HttpOnly');
  });

  it('4. Login with incorrect password returns 401 and sets no cookie', async () => {
    await request(app).post('/api/auth/register').send(validUserPayload);

    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword@1',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid email or password/i);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('6. Access protected API without a valid token (missing, invalid, expired) returns 401', async () => {
    const noTokenRes = await request(app).get('/api/auth/me');
    expect(noTokenRes.status).toBe(401);

    const badTokenRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${env.cookieName}=invalid.jwt.token`);
    expect(badTokenRes.status).toBe(401);
    expect(badTokenRes.body.message).toMatch(/invalid/i);

    const user = await User.create({
      name: 'Expired User',
      email: 'expired@example.com',
      password: 'Password@123',
    });
    const expiredToken = jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, {
      expiresIn: -10,
    });

    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${env.cookieName}=${expiredToken}`);
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body.message).toMatch(/expired/i);
  });

  it('7. Logout clears HTTP-only cookie and revokes access to protected routes', async () => {
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send(validUserPayload);

    const meBeforeLogout = await agent.get('/api/auth/me');
    expect(meBeforeLogout.status).toBe(200);
    expect(meBeforeLogout.body.user.email).toBe('alice@example.com');

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);
    const clearedCookie = logoutRes.headers['set-cookie']?.find((c) =>
      c.startsWith(`${env.cookieName}=`)
    );
    expect(clearedCookie).toBeDefined();

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.status).toBe(401);
  });

  it('8. Role-based access control restricts standard users from admin endpoints and allows admins', async () => {
    const userAgent = request.agent(app);
    await userAgent.post('/api/auth/register').send(validUserPayload);

    const forbiddenRes = await userAgent.get('/api/admin/dashboard');
    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body.message).toMatch(/access denied/i);

    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'AdminPassword@123',
      role: 'admin',
    });

    const adminAgent = request.agent(app);
    const adminLoginRes = await adminAgent.post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword@123',
    });
    expect(adminLoginRes.status).toBe(200);
    expect(adminLoginRes.body.user.role).toBe('admin');

    const adminDashRes = await adminAgent.get('/api/admin/dashboard');
    expect(adminDashRes.status).toBe(200);
    expect(adminDashRes.body.stats.totalUsers).toBe(2);
    expect(adminDashRes.body.stats.adminCount).toBe(1);
    expect(adminDashRes.body.stats.standardUserCount).toBe(1);
    expect(adminDashRes.body.users).toHaveLength(2);
  });
});
