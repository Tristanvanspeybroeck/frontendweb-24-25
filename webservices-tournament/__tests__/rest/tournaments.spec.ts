import type supertest from 'supertest'; // 👈 1
import { prisma } from '../../src/data';
import { login } from '../helpers/login';
import testAuthHeader from '../helpers/testAuthHeader';
import withServer from '../helpers/withServer';
// ...
const data = {
  members: [
    {
      id: 1,
      name: 'Tristan',
    },
    {
      id: 2,
      name: 'Alex',
    },
  ],
  
  tournaments: [
    {
      id: 1,
      makerID: 1,
      name: 'Tournament 1',
      description: 'Best out of 3',
      game: 'Rainbow Six Siege',
      priceMoney: 2000,
      date: new Date(2025,5,8,19,0),
    },
    {
      id: 2,
      makerID: 1,
      name: 'Tournament 2',
      description: 'Knockout rounds',
      game: 'Rocket League',
      priceMoney: 500,
      date: new Date(2025,6,16,19,30),
    },
    {
      id: 3,
      makerID: 2,
      name: 'Tournament 3',
      description: 'Single elimination',
      game: 'Rainbow Six Siege',
      priceMoney: 1500,
      date: new Date(2025,11,23,10,30),
    },
  ],
};

const dataToDelete = {
  tournaments: [1, 2, 3],
  members: [1,2],
};

describe('Tournaments', () => {
  // ...
  let request: supertest.Agent;
  let authHeader: string; // 👈 3

  // 👇 2
  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request); // 👈 3
  });
  const url = '/api/tournaments';

  describe('GET /api/tournaments', () => {
    // ...
    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    afterAll(async () => {
      await prisma.tournament.deleteMany({
        where: { id: { in: dataToDelete.tournaments } },
      });    
    });

    it('it should 200 and return all tournaments', async () => {
      // 👇 4
      const response = await request.get(url);
      expect(response.status).toBe(200);
      expect(response.body.items.length).toBe(3);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          // invullen met de data expected hou rekening met makerID dat je de maker terug geeft en niet de id zelf
          {
            id: 1,
            maker: {
              id: 1,
              name: 'Test User',
            },
            name: 'Tournament 1',
            description: 'Best out of 3',
            game: 'Rainbow Six Siege',
            priceMoney: 2000,
            date: new Date(2025,5,8,19,0).toJSON(),
          },
          {
            id: 2,
            maker: {
              id: 1,
              name: 'Test User',
            },
            name: 'Tournament 2',
            description: 'Knockout rounds',
            game: 'Rocket League',
            priceMoney: 500,
            date: new Date(2025,6,16,19,30).toJSON(),
          },
          {
            id: 3,
            maker: {
              id: 2,
              name: 'Admin User',
            },
            name: 'Tournament 3',
            description: 'Single elimination',
            game: 'Rainbow Six Siege',
            priceMoney: 1500,
            date: new Date(2025,11,23,10,30).toJSON(),
          },
        ]),
      );
    });

    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    });
  });

  describe.only('GET /api/tournaments/me', () => {
    // ...
    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    afterAll(async () => {
      await prisma.tournament.deleteMany({
        where: { id: { in: dataToDelete.tournaments } },
      });    
    });

    it('it should 200 and return all tournaments', async () => {
      // 👇 4
      const response = await request.get(`${url}/me`).set('Authorization', authHeader);
      expect(response.status).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          // invullen met de data expected hou rekening met makerID dat je de maker terug geeft en niet de id zelf
          {
            id: 1,
            maker: {
              id: 1,
              name: 'Test User',
            },
            name: 'Tournament 1',
            description: 'Best out of 3',
            game: 'Rainbow Six Siege',
            priceMoney: 2000,
            date: new Date(2025,5,8,19,0).toJSON(),
          },
          {
            id: 2,
            maker: {
              id: 1,
              name: 'Test User',
            },
            name: 'Tournament 2',
            description: 'Knockout rounds',
            game: 'Rocket League',
            priceMoney: 500,
            date: new Date(2025,6,16,19,30).toJSON(),
          },
        ]),
      );
    });

    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}/me?invalid=true`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    });

    testAuthHeader(() => request.get(`${url}/me`));
  });

  describe('GET /api/transactions/:id', () => {
    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    afterAll(async () => {
      await prisma.tournament.deleteMany({
        where: { id: { in: dataToDelete.tournaments } },
      });    
    });

    it('should 200 and return the requested tournament', async () => {
      const respons = await request.get(`${url}/1`).set('Authorization',authHeader);
      expect(respons.status).toBe(200);
      expect(respons.body).toEqual({
        id: 1,
        maker: {
          id: 1,
          name: 'Test User',
        },
        name: 'Tournament 1',
        description: 'Best out of 3',
        game: 'Rainbow Six Siege',
        priceMoney: 2000,
        date: new Date(2025,5,8,19,0).toJSON(),
      });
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

  describe('POST /api/tournaments', () => {
    const tournamentsToDelete: number[] = [];

    beforeAll(async () => {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    afterAll(async () => {
      await prisma.tournament.deleteMany({
        where: { id: { in: dataToDelete.tournaments } },
      });    
    });

    it('should 201 and return the created tournament', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        name: 'Test',
        description: 'Best out of 3',
        game: 'Game',
        priceMoney: 2000,
        date: '2025-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);

      expect(response.status).toBe(201);
      expect(response.body.id).toBeTruthy();
      expect(response.body.name).toBe('Test');
      expect(response.body.description).toBe('Best out of 3');
      expect(response.body.game).toBe('Game');
      expect(response.body.priceMoney).toBe(2000);
      expect(response.body.date).toBe('2025-05-08T00:00:00.000Z');
      expect(response.body.maker).toEqual({
        id: 1,
        name: 'Test User',
      });

      tournamentsToDelete.push(response.body.id);
    });

    it('should 400 when missing name', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        description: 'Best out of 3',
        game: 'Game',
        priceMoney: 2000,
        date: '2025-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when missing game', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        name: 'Test',
        description: 'Best out of 3',
        priceMoney: 2000,
        date: '2025-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('game');
    });

    it('should 400 when missing date', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        name: 'Test',
        description: 'Best out of 3',
        game: 'Game',
        priceMoney: 2000,
      }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('date');
    });
    testAuthHeader(() => request.post(url));
  });
    
  describe('PUT /api/tournaments/:id', () => {
    beforeAll(async ()=> {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    afterAll(async ()=>{
      await prisma.tournament.deleteMany({
        where:{id:{in: dataToDelete.tournaments}},
      });
    });

    it('should 200 and return the created tournament', async () => {
      const response = await request.put(`${url}/1`).send({
        name: 'Testing',
        description: 'Best out of 5',
        game: 'Civ6',
        priceMoney: 300,
        date: '2026-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);
  
      expect(response.status).toBe(200);
      expect(response.body.id).toEqual(1);
      expect(response.body.name).toBe('Testing');
      expect(response.body.description).toBe('Best out of 5');
      expect(response.body.game).toBe('Civ6');
      expect(response.body.priceMoney).toBe(300);
      expect(response.body.date).toBe('2026-05-08T00:00:00.000Z');
      expect(response.body.maker).toEqual({
        id: 1,
        name: 'Test User',
      });
    });
    it('should 400 when not the maker', async () => {
      const response = await request.put(`${url}/3`).send({
        name: 'Testing',
        description: 'Best out of 5',
        game: 'Civ6',
        priceMoney: 300,
        date: '2026-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);
      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'You are not the maker of this tournament',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 404 when tournament does not exsist', async () => {
      const response = await request.put(`${url}/200`).send({
        name: 'Testing',
        description: 'Best out of 5',
        game: 'Civ6',
        priceMoney: 300,
        date: '2026-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament found with this id',
      });
      expect(response.body.stack).toBeTruthy();
    });
    it('should 400 when missing name', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        description: 'Best out of 3',
        game: 'Game',
        priceMoney: 2000,
        date: '2025-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when missing game', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        name: 'Test',
        description: 'Best out of 3',
        priceMoney: 2000,
        date: '2025-05-08T00:00:00.000Z',
      }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('game');
    });

    it('should 400 when missing date', async () => {
      const response = await request.post(url).send({
        // data voor creatie
        name: 'Test',
        description: 'Best out of 3',
        game: 'Game',
        priceMoney: 2000,
      }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('date');
    });
    testAuthHeader(() => request.put(`${url}/1`));
  });

  describe('DELETE /api/tournaments/:id',() => {
    beforeAll(async ()=> {
      await prisma.tournament.createMany({data: data.tournaments});
    });

    afterAll(async ()=>{
      await prisma.tournament.deleteMany({
        where:{id:{in: dataToDelete.tournaments}},
      });
    });

    it('should 204 and return nothing', async () => {
      const response = await request.delete(`${url}/1`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(204);
      expect(response.body).toEqual({});
    });

    it('should 404 when tournament does not exsist', async () => {
      const response = await request.delete(`${url}/200`).set('Authorization', authHeader);
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament found with this id',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 when not the maker', async () => {
      const response = await request.delete(`${url}/3`).set('Authorization', authHeader);
      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'You are not the maker of this tournament',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid tournament id', async () => {
      const response = await request.delete(`${url}/invalid`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });
    testAuthHeader(() => request.delete(`${url}/1`));
  });
  // ...
});
