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

  memberTeams: [
    {
      id: 1,
      memberID: 1,
      teamID: 3,
      regDate: new Date(2023,11,23,10,30),
      type: 'Player',
    },
    {
      id:2,
      memberID: 2,
      teamID: 3,
      regDate: new Date(2023,11,23,10,30),
      type: 'Admin',
    },
  ],

  teamTournaments: [
    {
      id: 1,
      teamID: 1,
      tournamentID: 2,
      registrationDate: new Date(2023,11,23,10,30),
    },
    {
      id:2,
      teamID: 2,
      tournamentID: 2,
      registrationDate: new Date(2023,11,23,10,30),
    },

    {
      id:3,
      teamID: 3,
      tournamentID: 3,
      registrationDate: new Date(2023,11,23,10,30),
    },
  ],
};

const dataToDelete = {
  teams: [1,2,3],
  tournaments: [1,2,3],
  teamTournaments: [1,2],
  memberTeams: [1,2],
};

describe('TeamTournament', () => {
  let request: supertest.Agent;
  let authHeader: string;
  let adminAuthHeader: string;

  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request);
    adminAuthHeader = await loginAdmin(request);
    await prisma.team.createMany({ data: data.teams });
    await prisma.tournament.createMany({ data: data.tournaments });
    await prisma.teamTournament.createMany({ data: data.teamTournaments });
    await prisma.memberTeam.createMany({ data: data.memberTeams });
  });

  afterAll(async () => {
    await prisma.tournament.deleteMany({
      where: { id: { in: dataToDelete.tournaments } },
    });
    await prisma.team.deleteMany({
      where: { id: { in: dataToDelete.teams } },
    });

    await prisma.teamTournament.deleteMany({
      where: { id: { in: dataToDelete.teamTournaments } },
    });
  });

  const url = '/api/tournaments/';

  describe('GET /api/tournamets/:id/teams', () => {
    it('should 200 and return all teams in tournament', async () => {
      const response = await request.get(`${url}2/teams`);

      expect(response.status).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          {
            id: 1,
            name: 'Adeleric',
            registrationDate: '2023-12-23T09:30:00.000Z',
          },
          {
            id: 2,
            name: 'Faze',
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
      const response = await request.get(`${url}999/members`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('GET /api/tournament/:id/teams/:teamId', () => {
    
    it('should 200 and return the specified team', async () => {
      const response = await request.get(`${url}2/teams/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Adeleric',
        registrationDate: '2023-12-23T09:30:00.000Z',
      });
    });

    it('should 404 when the team is not part of the tournamnt', async () => {
      const response = await request.get(`${url}1/teams/999`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No team with this id exists in the tournament',
      });
    });

    it('should 404 when tournament does not exist', async () => {
      const response = await request.get(`${url}999/teams/1`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('POST /api/tournaments/:id/teams/:teamId', () => {
    const teamTournamentToDelete: number[] = [];

    afterAll(async () => {
      await prisma.teamTournament.deleteMany({ where: { id: { in: teamTournamentToDelete } } });
    });

    it('should 201 and add the team to the tournament', async () => {
      const beforeRequestTime = Date.now();
    
      const response = await request.post(`${url}2/teams/3`)
        .send({})
        .set('Authorization', adminAuthHeader);
    
      const afterRequestTime = Date.now();
    
      expect(response.statusCode).toBe(201);    
      expect(response.body).toMatchObject({
        id: 3,
        name: 'Test',
      });
    
      const regDate = new Date(response.body.registrationDate);
      expect(regDate.getTime()).toBeGreaterThanOrEqual(beforeRequestTime);
      expect(regDate.getTime()).toBeLessThanOrEqual(afterRequestTime);

      const memberTournamentID = await prisma.teamTournament.findFirst({
        where: {
          teamID: 3,
          tournamentID: 2,
        },
      });
      expect(memberTournamentID).not.toBeNull();
      teamTournamentToDelete.push(memberTournamentID!.id);
    });

    it('should 409 when adding a duplicate team to the same tournament', async () => {
      const response = await request.post(`${url}2/teams/3`)
        .send({})
        .set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(409);
      expect(response.body).toMatchObject({
        code: 'CONFLICT',
        message: 'This team is already part of the tournament',
      });
    });

    it('should 400 when tournament ID is invalid', async () => {
      const response = await request.post(`${url}invalid/teams/3`)
        .set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should 404 when tournament does not exist', async () => {
      const response = await request.post(`${url}999/teams/3`)
        .set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No tournament with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });

    it('should 403 if member is not an admin from a team and tries to remove the team out of tournament'
      , async () => {
        const response = await request.delete(`${url}3/teams/3`)
          .set('Authorization', authHeader); 
  
        expect(response.statusCode).toBe(403);
        expect(response.body.code).toBe('FORBIDDEN');
        expect(response.body.message).toBe('You do not have permission to manage this team.');
      });
    
    testAuthHeader(() => request.post(`${url}1/teams/1`));
  });

  describe('DELETE /api/tournaments/:id/teams/:teamId', () => {
    const memberTeamsToDelete: number[] = [];
    const memberToDelete: number[] = [];
    
    afterAll(async () => {
      await prisma.teamTournament.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
      await prisma.member.deleteMany({ where: { id: { in: memberToDelete } } });
    });
    
    it('should 403 if user is not an admin and tries to remove team drom tournament', async () => {
      const response = await request.delete(`${url}2/teams/3`)
        .set('Authorization', authHeader); 
  
      expect(response.statusCode).toBe(403);
      expect(response.body.code).toBe('FORBIDDEN');
      expect(response.body.message).toBe('You do not have permission to manage this team.');
    });

    it('should 404 if team does nog exist in tournament', async () => {
      const response = await request.delete(`${url}1/teams/3`)
        .set('Authorization', adminAuthHeader); 
  
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toBe('Team is not registered in this tournament.');
    });
  
    it('should 200 and successfully delete a team out of a tournament', async () => {
      const response = await request.delete(`${url}3/teams/3`)
        .set('Authorization', adminAuthHeader);
  
      expect(response.statusCode).toBe(200);
  
      const deletedMember = await prisma.teamTournament.findUnique({ where: { id: 3 } });
      expect(deletedMember).toBeNull();
    });
  
    it('should 404 when tournament does not exist', async () => {
      const response = await request.delete(`${url}999/teams/3`)
        .set('Authorization', adminAuthHeader);
  
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toBe('No tournament with this id exists');
    });
  
    testAuthHeader(() => request.delete(`${url}2/teams/3`));
  });  
});
