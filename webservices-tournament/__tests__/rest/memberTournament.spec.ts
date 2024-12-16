import type supertest from 'supertest';
import { prisma } from '../../src/data';
import withServer from '../helpers/withServer';
import { login, loginAdmin } from '../helpers/login';
import testAuthHeader from '../helpers/testAuthHeader';

const data = {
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

  memberTournament: [
    {
      id: 1,
      memberID: 1,
      tournamentID: 1,
      registrationDate: new Date(2023,11,23,10,30),
    },
    {
      id:2,
      memberID: 2,
      tournamentID: 1,
      registrationDate: new Date(2023,11,23,10,30),
    },
  ],
};

const dataToDelete = {
  tournament: [1,2,3],
  memberTournament: [1,2],
};

describe('MemberTournament', () => {
  let request: supertest.Agent;
  let authHeader: string;
  let authHeaderAdmin: string;

  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request);
    authHeaderAdmin = await loginAdmin(request);
    await prisma.tournament.createMany({ data: data.tournaments });
    await prisma.memberTournament.createMany({ data: data.memberTournament});
  });

  afterAll(async () => {
    await prisma.memberTournament.deleteMany({ where: { id: { in: dataToDelete.memberTournament} } });
    await prisma.tournament.deleteMany({ where: { id: { in: dataToDelete.tournament } } });
  });

  const url = '/api/tournaments/';

  describe('GET /api/tournaments/:id/members', () => {
    it('should 200 and return all members in a tournament', async () => {
      const response = await request.get(`${url}1/members`);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          {
            id: 1,
            name: 'Test User',
            email: 'test.user@hogent.be',
            birthdate: '2003-11-22T00:00:00.000Z',
            registrationDate: '2023-12-23T09:30:00.000Z',
          },
          {
            id: 2,
            name: 'Admin User',
            email: 'admin.user@hogent.be',
            birthdate: '2003-11-22T00:00:00.000Z',
            registrationDate: '2023-12-23T09:30:00.000Z',
          },
        ]),
      );
    });

    it('should 400 when tournament ID is invalid', async () => {
      const response = await request.get(`${url}invalid/members`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should 404 when tournament does not exist', async () => {
      const response = await request.get(`${url}999/members`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('GET /api/tournaments/:id/members/:memberId', () => {
    it('should 200 and return the specified member', async () => {
      const response = await request.get(`${url}1/members/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
        registrationDate: '2023-12-23T09:30:00.000Z',
      });
    });

    it('should 404 when the member is not part of the tournament', async () => {
      const response = await request.get(`${url}1/members/999`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No member with this id exists in the tournament',
      });
    });

    it('should 404 when tournament does not exist', async () => {
      const response = await request.get(`${url}999/members/1`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('POST /api/tournaments/:id/members', () => {
    const memberTeamsToDelete: number[] = [];

    afterAll(async () => {
      await prisma.memberTeam.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
    });

    it('should 201 and add the member to the tournament', async () => {
      const beforeRequestTime = Date.now();
    
      const response = await request.post(`${url}2/members`)
        .set('Authorization', authHeader);
    
      const afterRequestTime = Date.now();
    
      expect(response.statusCode).toBe(201);    
      expect(response.body).toMatchObject({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
      });
    
      const regDate = new Date(response.body.registrationDate);
      expect(regDate.getTime()).toBeGreaterThanOrEqual(beforeRequestTime);
      expect(regDate.getTime()).toBeLessThanOrEqual(afterRequestTime);

      const memberTeamID = await prisma.memberTournament.findFirst({
        where: {
          tournamentID: 2,
          memberID: 1,
        },
      });
      expect(memberTeamID).not.toBeNull();
      memberTeamsToDelete.push(memberTeamID!.id);
    });

    it('should 409 when adding a duplicate member to the same team', async () => {
      const response = await request.post(`${url}1/members`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(409);
      expect(response.body).toMatchObject({
        code: 'CONFLICT',
        message: 'This member is already part of the tournament',
      });
    });

    it('should 400 when tournament ID is invalid', async () => {
      const response = await request.post(`${url}invalid/members`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should 404 when tournament does not exist', async () => {
      const response = await request.post(`${url}999/members`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });

    testAuthHeader(() => request.post(`${url}1/members`));
  });

  describe('DELETE /api/teams/:id/members/:memberId', () => {
    const memberTeamsToDelete: number[] = [];
    const memberToDelete: number[] = [];
    
    afterAll(async () => {
      await prisma.memberTeam.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
      await prisma.member.deleteMany({ where: { id: { in: memberToDelete } } });
    });
  
    it('should 200 and successfully delete a member', async () => {
      const response = await request.delete(`${url}1/members`)
        .set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(200);
  
      const deletedMember = await prisma.memberTeam.findUnique({ where: { id: 1 } });
      expect(deletedMember).toBeNull();
    });
  
    it('should 404 when tournament does not exist', async () => {
      const response = await request.delete(`${url}999/members`)
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toBe('No tournament with this id exists');
    });
  
    it('should 404 when member does not exist in the tournament', async () => {
      const response = await request.delete(`${url}3/members`)
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toBe('No member with this id exists in the tournament');
    });
  
    testAuthHeader(() => request.delete(`${url}1/members`));
  });  
});
