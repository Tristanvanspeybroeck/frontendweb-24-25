// __tests__/rest/transactions.spec.ts
// ...
// import createServer from '../../src/createServer'; 
// import type { Server } from '../../src/createServer'; 
import exp from 'constants';
import { prisma } from '../../src/data';
import { login } from '../helpers/login';
import testAuthHeader from '../helpers/testAuthHeader';

// ...
const data = {
  // ...
  // 👇 1
  // users: [
  //   {
  //     id: 1,
  //     name: 'Test User',
  //   },
  // ],
};

const dataToDelete = {
  // ...
  // users: [1]  👈 1
};

describe('Tournaments', () => {
  // ...
  let request: supertest.Agent;
  let authHeader: string; // 👈 3

  // 👇 2
  withServer((r) => (request = r));

  beforeAll(async () => {
    /* 👇 2
    server = await createServer();
    request = supertest(server.getApp().callback());
    */
    authHeader = await login(request); // 👈 3
  });

  /* 👇 2
  afterAll(async () => {
    await server.stop();
  });
  */

  // ...
  const url = '/api/tournaments';

  describe('GET /api/tournaments', () => {
    // ...
    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    it('it should 200 and return all tournaments', async () => {
      // 👇 4
      const response = await request.get(url).set('Authorization', authHeader);
      expect(response.status).toBe(200);
      expect(response.body.items,length).toBe(3);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          // invullen met de data expected hou rekening met makerID dat je de maker terug geeft en niet de id zelf
        ]),
      );
    });

    testAuthHeader(() => request.get(url)); // 👈 5
  });

  describe('GET /api/transactions/:id', () => {
    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    it('should 200 and return the tournament', async () => {
      const respons = await request.get(`${url}/1`).set('Autorization',authHeader);
      expect(respons.status).toBe(200);
      expect(respons.body).toEqual(); // toevoegen data
    });

    it('it should 404 when tournament does not exist', async () => {
      const response = await request.get(`${url}/100`).set('Authorization', authHeader);
      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('it should 400 when tournament id is not valid', async () => {
      const response = await request.get(`${url}/invalid`).set('Authorization', authHeader);
      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('POST /api/tournaments', async () => {
    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.members});
    });

    it('should 201 and return the created tournament', async () => {
      const response = await request.post(url).send({
        // data voor creatie
      });
      expect(response.status).toBe(201);
      expect(response.body.id).toBeTruthy();
      expect(response.body.name).toBe('name');
      expect(response.body.priceMoney).toBe(0);
      // verder aanvullen 
    });
  });
  // ...
});
