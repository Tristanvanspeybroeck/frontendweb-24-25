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
      memberID: 1,
      teamID: 1,
      regDate: new Date(2023,11,23,10,30),
      type: 'Player',
    },
    {
      id:2,
      memberID: 2,
      teamID: 1,
      regDate: new Date(2023,11,23,10,30),
      type: 'Admin',
    },
  ],
};

const dataToDelete = {
  teams: [1,2,3],
  memberTeams: [1,2],
};

describe('MemberTeam', () => {
  let request: supertest.Agent;
  let authHeader: string;
  let authHeaderAdmin: string;

  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request);
    authHeaderAdmin = await loginAdmin(request);
    await prisma.team.deleteMany({});
    await prisma.memberTeam.deleteMany({});
    await prisma.team.createMany({ data: data.teams });
    await prisma.memberTeam.createMany({ data: data.memberTeams });
  });

  afterAll(async () => {
    await prisma.memberTeam.deleteMany({ where: { id: { in: dataToDelete.memberTeams } } });
    await prisma.team.deleteMany({ where: { id: { in: dataToDelete.teams } } });
  });

  const url = '/api/teams';

  describe('GET /api/teams/:id/members', () => {
    it('should 200 and return all members in a team', async () => {
      const response = await request.get(`${url}/1/members`);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(
        expect.arrayContaining([
          {
            id: 1,
            name: 'Test User',
            email: 'test.user@hogent.be',
            birthdate: '2003-11-22T00:00:00.000Z',
            type: 'Player',
            regDate: '2023-12-23T09:30:00.000Z',
          },
          {
            id: 2,
            name: 'Admin User',
            email: 'admin.user@hogent.be',
            birthdate: '2003-11-22T00:00:00.000Z',
            type: 'Admin',
            regDate: '2023-12-23T09:30:00.000Z',
          },
        ]),
      );
    });

    it('should 400 when team ID is invalid', async () => {
      const response = await request.get(`${url}/invalid/members`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should 404 when team does not exist', async () => {
      const response = await request.get(`${url}/999/members`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No team with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('GET /api/teams/:id/:memberId', () => {
    it('should 200 and return the specified member', async () => {
      const response = await request.get(`${url}/1/members/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
        type: 'Player',
        regDate: '2023-12-23T09:30:00.000Z',
      });
    });

    it('should 404 when the member is not part of the team', async () => {
      const response = await request.get(`${url}/1/members/999`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No member with this id exists in the team',
      });
    });

    it('should 404 when team does not exist', async () => {
      const response = await request.get(`${url}/999/members/1`)
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No team with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });
  });

  describe('POST /api/teams/:id/members', () => {
    const memberTeamsToDelete: number[] = [];

    afterAll(async () => {
      await prisma.memberTeam.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
    });

    it('should 201 and add the member to the team', async () => {
      const beforeRequestTime = Date.now();
    
      const response = await request.post(`${url}/2/members`)
        .send({
          type: 'Player',
        })
        .set('Authorization', authHeader);
    
      const afterRequestTime = Date.now();
    
      expect(response.statusCode).toBe(201);
      expect(response.body.id).toBeTruthy();
    
      expect(response.body).toMatchObject({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
        type: 'Player',
      });
    
      const regDate = new Date(response.body.regDate);
      expect(regDate.getTime()).toBeGreaterThanOrEqual(beforeRequestTime);
      expect(regDate.getTime()).toBeLessThanOrEqual(afterRequestTime);

      const memberTeamID = await prisma.memberTeam.findFirst({
        where: {
          teamID: 2,
          memberID: 1,
        },
      });
      expect(memberTeamID).not.toBeNull();
      memberTeamsToDelete.push(memberTeamID!.id);
    });

    it('should 400 when missing type', async () => {
      const response = await request.post(`${url}/2/members`)
        .send({})
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('type');
    });

    it('should 409 when adding a duplicate member to the same team', async () => {
      const response = await request.post(`${url}/1/members`)
        .send({
          type: 'Player',
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(409);
      expect(response.body).toMatchObject({
        code: 'CONFLICT',
        message: 'This member is already part of the team',
      });
    });

    it('should 400 when team ID is invalid', async () => {
      const response = await request.post(`${url}/invalid/members`)
        .send({
          memberID: 3,
          type: 'Player',
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should 404 when team does not exist', async () => {
      const response = await request.post(`${url}/999/members`)
        .send({
          type: 'Player',
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No team with this id exists',
      });

      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 when an invalid type is provided', async () => {
      const response = await request.post(`${url}/2/members`)
        .send({
          type: 'InvalidType',
        })
        .set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('type');
    });

    testAuthHeader(() => request.post(`${url}/1/members`));
  });

  describe('PUT /api/teams/:id/members/:memberId', () => {
    const memberTeamsToDelete: number[] = [];
    const memberToDelete: number[] = [];
    
    afterAll(async () => {
      await prisma.memberTeam.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
      await prisma.member.deleteMany({ where: { id: { in: memberToDelete } } });
    });
    it('should 200 and update the member if the logged-in user is an admin and type is valid', async () => {
      const newType = 'Support'; 

      const response = await request.put(`${url}/1/members/1`).send({
        type: newType,
      }).set('Authorization', authHeaderAdmin);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: 1,
        name: 'Test User',
        email: 'test.user@hogent.be',
        birthdate: '2003-11-22T00:00:00.000Z',
        type: newType,
        regDate: '2023-12-23T09:30:00.000Z',
      });
    });

    it('should 400 Bad Request if the provided type is invalid', async () => {
      const memberID = 1;
      const teamID = 1;
      const invalidType = 'InvalidType';

      const response = await request.put(`${url}/${teamID}/members/${memberID}`)
        .set('Authorization', authHeaderAdmin) 
        .send({
          type: invalidType,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: expect.stringContaining('Validation failed, check details for more information'),
      });
    });

    it('should 403 Unauthorized if the logged-in user is not an admin', async () => {
      const response = await request.put(`${url}/1/members/1`)
        .send({
          type: 'Support',
        }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You do not have permission to manage this team.',
      });
    });

    it('should 404 if the team does not exist', async () => {
      const memberID = 1;
      const teamID = 999; 
      const newType = 'Coach';

      const response = await request.put(`${url}/${teamID}/members/${memberID}`)
        .set('Authorization', authHeaderAdmin) // Admin user
        .send({
          type: newType,
        });

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No team with this id exists',
      });
    });

    it('should 404 if the member does not exist in the team', async () => {
      const memberID = 999; 
      const teamID = 1;
      const newType = 'Coach'; 

      const response = await request.put(`${url}/${teamID}/members/${memberID}`)
        .set('Authorization', authHeaderAdmin) // Admin user
        .send({
          type: newType,
        });

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No member with this id exists in the team',
      });
    });
    testAuthHeader(() => request.put(`${url}/1/members/1`));
  });

  describe('DELETE /api/teams/:id/members/:memberId', () => {
    const memberTeamsToDelete: number[] = [];
    const memberToDelete: number[] = [];
    
    afterAll(async () => {
      await prisma.memberTeam.deleteMany({ where: { id: { in: memberTeamsToDelete } } });
      await prisma.member.deleteMany({ where: { id: { in: memberToDelete } } });
    });
    
    it('should 403 if user is not an admin and tries to remove another member', async () => {
      const response = await request.delete(`${url}/1/members/2`)
        .set('Authorization', authHeader); 
  
      expect(response.statusCode).toBe(403);
      expect(response.body.code).toBe('FORBIDDEN');
      expect(response.body.message).toBe('You are not allowed to remove other members');
    });
  
    it('should 409 when trying to delete the last admin of a team', async () => { 
      const response = await request.delete(`${url}/1/members/2`)
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(409);
      expect(response.body.code).toBe('CONFLICT');
      expect(response.body.message).toBe('Cannot delete this member because they are the only admin in the team');
    });
  
    it('should 200 and successfully delete a member', async () => {
      const response = await request.delete(`${url}/1/members/1`)
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(200);
  
      const deletedMember = await prisma.memberTeam.findUnique({ where: { id: 1 } });
      expect(deletedMember).toBeNull();
    });
  
    it('should 404 when team does not exist', async () => {
      const response = await request.delete(`${url}/999/members/1`)
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toBe('No team with this id exists');
    });
  
    it('should 404 when member does not exist in the team', async () => {
      const response = await request.delete(`${url}/1/members/999`)
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toBe('No member with this id exists in the team');
    });
  
    it('should allow an admin to delete themselves', async () => {
      const member = await prisma.member.create({
        data: {
          id: 3,
          name: 'Hulp',
          email: 'hulp@hulp.be',
          password_hash: 'whfNVJNGUJNVPNRGNJFVNjvbp',
          birthdate: '2024-05-08T00:00:00.000Z',
          roles: 'Member',
        },
      });
      const memberTeam = await prisma.memberTeam.create({
        data: {
          memberID: 3,
          teamID: 1,
          type: 'Admin',
        },
      });
      const response = await request.delete(`${url}/1/members/2`) 
        .set('Authorization', authHeaderAdmin);
  
      expect(response.statusCode).toBe(200);
      expect(response.body.message).toEqual('Member successfully deleted out of the team.');
  
      const deletedAdmin = await prisma.memberTeam.findUnique({ where: { id: 2 } });
      expect(deletedAdmin).toBeNull();

      memberTeamsToDelete.push(memberTeam.id);
      memberToDelete.push(member.id);

    });
  
    testAuthHeader(() => request.delete(`${url}/1/members/1`));
  });  
});
