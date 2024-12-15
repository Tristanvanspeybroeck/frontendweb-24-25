import type supertest from 'supertest';
import { prisma } from '../../src/data';
import withServer from '../helpers/withServer';
import { login, loginAdmin } from '../helpers/login';
import testAuthHeader from '../helpers/testAuthHeader';

describe('Members', () => {
  let request: supertest.Agent;
  let authHeader: string;
  let adminAuthHeader: string;

  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request);
    adminAuthHeader = await loginAdmin(request);
  });

  const url = '/api/members';

  describe('GET /api/members', () => {

    it('should 200 and return all users for an admin', async () => {
      const response = await request.get(url).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(expect.arrayContaining([{
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
      }, {
        id: 2,
        name: 'Admin User',
        email: 'admin.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
      }]));
    });

    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    });

    it('should 403 when not an admin', async () => {
      const response = await request.get(url).set('Authorization', authHeader);
      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this part of the application',
      });
    });
    testAuthHeader(() => request.get(url));
  });

  describe('GET /api/members/:id', () => {
    it('should 200 and return the requested member', async () => {
      const response = await request.get(`${url}/1`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
      });
    });

    it('should 200 and return my member info when passing \'me\' as id', async () => {
      const response = await request.get(`${url}/me`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
      });
    });

    it('should 404 with not existing member (and admin user requesting)', async () => {
      const response = await request.get(`${url}/123`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No member with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid member id (and admin user requesting)', async () => {
      const response = await request.get(`${url}/invalid`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should 403 when not an admin and not own member id', async () => {
      const response = await request.get(`${url}/2`).set('Authorization', authHeader);
      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this members information',
      });
    });
    testAuthHeader(() => request.get(`${url}/1`));
  });

  describe('POST /api/members', () => {
    afterAll(async () => {
      await prisma.member.deleteMany({
        where: {
          email: 'new.user@hogent.be',
        },
      });
    });
    it('should 200 and return the registered user', async () => {
      const response = await request.post(url)
        .send({
          name: 'NewUser',
          email: 'new.user@hogent.be',
          birthdate: '2005-05-08T00:00:00.000Z',
          password: '123456789101112',
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.token).toBeDefined();
    });

    it('should return 400 when name is too short', async () => {
      const response = await request.post(url)
        .send({
          name: 'Nu',
          email: 'new.user@hogent.be',
          birthdate: '2005-05-08T00:00:00.000Z',
          password: '123456789101112',
        });
      
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });
  
    it('should return 400 when email is invalid', async () => {
      const response = await request.post(url)
        .send({
          name: 'NewUser',
          email: 'new.user@invalid',
          birthdate: '2005-05-08T00:00:00.000Z',
          password: '123456789101112',
        });
      
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('email');
    });
  
    it('should return 400 when birthdate is in the future', async () => {
      const response = await request.post(url)
        .send({
          name: 'NewUser',
          email: 'new.user@hogent.be',
          birthdate: '2050-05-08T00:00:00.000Z',
          password: '123456789101112',
        });
      
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('birthdate');
    });
  
    it('should return 400 when password is too short', async () => {
      const response = await request.post(url)
        .send({
          name: 'NewUser',
          email: 'new.user@hogent.be',
          birthdate: '2005-05-08T00:00:00.000Z',
          password: 'short',
        });
      
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('password');
    });
  });

  describe('PUT /api/members/:id', () => {
    it('should 200 and return the updated member', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'ChangedName',
          email: 'new.user@hogent.be',
          password: '12345678',
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'ChangedName',
        email: 'new.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
      });
    });

    it('should 403 when not an admin and not own user id', async () => {
      const response = await request.put(`${url}/2`)
        .send({
          name: 'ChangedName',
          email: 'new.user@hogent.be',
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this members information',
      });
    });
    // validation check for name,email and password are the same as the POST
    testAuthHeader(() => request.put(`${url}/1`));
  });

  describe('DELETE /api/members/:id', () => {
    it('should 204 and return nothing', async () => {
      const response = await request.delete(`${url}/1`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(204);
      expect(response.body).toEqual({});
    });

    it('should 404 with not existing user', async () => {
      const response = await request.delete(`${url}/123`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No member with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 403 when not an admin and not own user id', async () => {
      const response = await request.delete(`${url}/2`).set('Authorization', authHeader);
      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this members information',
      });
    });
    testAuthHeader(() => request.delete(`${url}/1`));
  });
});
