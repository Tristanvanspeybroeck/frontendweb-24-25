// __tests__/helpers/withServer.ts
import supertest from 'supertest'; // 👈 1
import type { Server } from '../../src/createServer'; // 👈 2
import createServer from '../../src/createServer'; // 👈 3
import { prisma } from '../../src/data'; // 👈 4
import { hashPassword } from '../../src/core/password'; // 👈 4
import Role from '../../src/core/roles'; // 👈 4

// 👇 1
export default function withServer(setter: (s: supertest.Agent) => void): void {
  let server: Server; // 👈 2

  beforeAll(async () => {
    server = await createServer(); // 👈 3

    // 👇 4
    const passwordHash = await hashPassword('12345678');
    await prisma.memeber.createMany({
      data: [
        {
          id: 1,
          name: 'Test User',
          email: 'test.user@hogent.be',
          birthdate: new Date('23-10-2003'),
          password_hash: passwordHash,
          roles: JSON.stringify([Role.MEMBER]),
        },
        {
          id: 2,
          name: 'Admin User',
          email: 'admin.user@hogent.be',
          birthdate: new Date('23-09-2005'),
          password_hash: passwordHash,
          roles: JSON.stringify([Role.ADMIN, Role.MEMBER]),
        },
      ],
    });

    // 👇 5
    setter(supertest(server.getApp().callback()));
  });

  afterAll(async () => {
    // 👇 6
    await prisma.tournament.deleteMany();
    await prisma.memeber.deleteMany();
    // await prisma.place.deleteMany();

    // 👇 7
    await server.stop();
  });
}
