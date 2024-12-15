import type supertest from 'supertest';
import { prisma } from '../../src/data';
import withServer from '../helpers/withServer';
import { login, loginAdmin } from '../helpers/login';
import testAuthHeader from '../helpers/testAuthHeader';

const data = {
  teams: [
    {
      id: 1,
      name: 'Adeleric',
    },
    {
      id: 2,
      name: 'Faze',
    },
    {
      id: 3,
      name: 'Test',
    },
  ],

  memberTeams: [
    {
      id: 1,
      memberID: 2,
      teamID: 1,
      type: 'Admin',
    },
    {
      id:2,
      memberID: 1,
      teamID: 1,
      type: 'Member',
    },
  ],
};

const dataToDelete = {
  teams: [1,2,3],
  memberTeams: [1,2],
};

describe('Teams', () => {
  let request: supertest.Agent;
  let authHeader: string;
  let authHeaderAdmin: string;

  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request);
    authHeaderAdmin = await loginAdmin(request);
  });

  const url = '/api/teams';

  describe('GET /api/teams', () => {
    beforeAll( async () => {
      await prisma.team.createMany({data: data.teams});
    });

    afterAll(async () => {
      await prisma.team.deleteMany({ where: { id: { in: dataToDelete.teams } } });
    });

    it('schould 200 and return all teams', async () => {
      const response = await request.get(url);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(3);
      expect(response.body.items).toEqual(expect.arrayContaining([{
        id: 1,
        name: 'Adeleric',
      },
      {
        id: 2,
        name: 'Faze',
      },
      {
        id: 3,
        name: 'Test',
      }]));
    });

    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    });
  });

  describe('GET /api/teams/:id', () => {
    beforeAll( async () => {
      await prisma.team.createMany({data: data.teams});
    });

    afterAll(async () => {
      await prisma.team.deleteMany({ where: { id: { in: dataToDelete.teams } } });
    });

    it('schould 200 and return the requested team', async () => {
      const response = await request.get(`${url}/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Adeleric',
      },
      );
    });

    it('should 404 when requesting not existing place', async () => {
      const response = await request.get(`${url}/200`);

      expect(response.statusCode).toBe(404);

      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No team with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 when invalid team id', async () => {
      const response = await request.get(`${url}/invalid`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });
  });

  describe('POST /api/teams', () => {
    const teamsToDelete: number[] = [];
    const memberTeamsToDelete: number[] = [];

    afterAll(async () => {
      await prisma.memberTeam.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
      await prisma.team.deleteMany({ where: { id: { in: teamsToDelete } } });
    });

    it('should 201, return the created team, and make the logged-in member an Admin for the team', async () => {
      const response = await request.post(url)
        .send({
          name: 'TeamWithAdmin',
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(201);
      expect(response.body.id).toBeTruthy();
      expect(response.body.name).toBe('TeamWithAdmin');

      const createdTeamId = response.body.id;
      teamsToDelete.push(createdTeamId);

      const memberTeam = await prisma.memberTeam.findFirst({
        where: {
          memberID: 1,
          teamID: createdTeamId,
          type: 'Admin',
        },
      });

      expect(memberTeam).toBeTruthy();
      memberTeamsToDelete.push(memberTeam!.id);
      expect(memberTeam).toMatchObject({
        memberID: 1,
        teamID: createdTeamId,
        type: 'Admin',
      });
    });

    it('should 409 for duplicate team name', async () => {
      const response = await request.post(url)
        .send({ name: 'TeamWithAdmin' })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(409);
      expect(response.body).toMatchObject({
        code: 'CONFLICT',
        message: 'A team with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 when missing name', async () => {
      const response = await request.post(url)
        .send({})
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when name is to short', async () => {
      const response = await request.post(url)
        .send({name: 'TE'})
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when name is to long', async () => {
      const response = await request.post(url)
        .send({name: 'qwertyuiopasdfghjklzxcvbnqwerty'})
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });
    testAuthHeader(() => request.post(url));
  });

  describe('PUT /api/teams/:id', () => {
    beforeAll(async () => {
      await prisma.team.createMany({ data: data.teams });
      await prisma.memberTeam.createMany({data: data.memberTeams});
    });
  
    afterAll(async () => {
      await prisma.team.deleteMany({ where: { id: { in: dataToDelete.teams } } });
      await prisma.memberTeam.deleteMany({ where: { id: { in: dataToDelete.memberTeams } } }); // Tussen tabel opruimen
    });
  
    it('should 403 when user is not an Admin of the team', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Changed name',
        })
        .set('Authorization', authHeader); // AuthHeader voor een non-Admin gebruiker
  
      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not authorized to perform this action.',
      });
    });
  
    it('should 200 when user is an Admin of the team', async () => {  
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Changed name',
        })
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Changed name',
      });
    });

    testAuthHeader(() => request.put(`${url}/1`));
  });
  
  describe('DELETE /api/teams/:id', () => {
    beforeAll(async () => {
      await prisma.team.createMany({ data: data.teams });
      await prisma.memberTeam.createMany({data: data.memberTeams});
    });
  
    afterAll(async () => {
      await prisma.team.deleteMany({ where: { id: { in: dataToDelete.teams } } });
      await prisma.memberTeam.deleteMany({ where: { id: { in: dataToDelete.memberTeams } } }); // Tussen tabel opruimen
    });
  
    it('should 403 when user is not an Admin of the team', async () => {
      const response = await request.delete(`${url}/1`)
        .set('Authorization', authHeader); // Non-Admin gebruiker
  
      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not authorized to perform this action.',
      });
    });
  
    it('should 204 when user is an Admin of the team', async () => {
      const response = await request.delete(`${url}/1`)
        .set('Authorization', authHeaderAdmin); // Admin gebruiker
  
      expect(response.statusCode).toBe(204); // Successful deletion
    });

    testAuthHeader(() => request.delete(`${url}/1`));
  });
  
});
