import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../core/password';
import Role from '../core/roles';

const prisma = new PrismaClient();

async function main() {
  // seed member
  // ===========
  const passwordHash = await hashPassword('12345678');
  await prisma.memeber.createMany({
    data:[
      {
        id: 1,
        name: 'Tristan',
        email: 'tristan.vanspeybroeck@student.hogent.be',
        birthdate: new Date(2003,10,23),
        password_hash: passwordHash,
        roles: JSON.stringify([Role.ADMIN, Role.MEMBER]),
      },
      {
        id: 2,
        name: 'Jasper',
        email: 'jasper@gmail.com',
        birthdate: new Date(2003,7,24),
        password_hash: passwordHash,
        roles: JSON.stringify([Role.MEMBER]),
      },
      {
        id: 3,
        name: 'Giel',
        email: 'giel.vanderspiegel@student.hogent.be',
        birthdate: new Date(1998,9,30),
        password_hash: passwordHash,
        roles: JSON.stringify([Role.MEMBER]),
      },
    ],
  });

  //   // seed teams
  //   // ==========
  await prisma.team.createMany({
    data: [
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
        name: 'Harde kern',
      },
    ],
  });

  //   // Seed tournaments
  //   // ================
  await prisma.tournament.createMany({
    data: [
      {
        id: 1,
        name: 'Tournament 1',
        makerID: 1,
        description: 'Best out of 3',
        game: 'Rainbow Six Seige',
        priceMoney: 2000,
        date: new Date(2025,5,8,19,0),
      },
      {
        id: 2,
        name: 'Tournament 2',
        makerID: 1,
        description: 'Best out of 3',
        game: 'Rocket Leauge',
        priceMoney: 500,
        date: new Date(2025,6,16,19,30),
      },
      {
        id: 3,
        name: 'Tournament 3 solo game',
        makerID: 1,
        description: 'Best out of 3 in de finals',
        game: 'fifa',
        priceMoney: 750,
        date: new Date(2025,11,23,10,30),
      },
    ],
  });

  //   // Seed memberteam
  //   // ===============
  await prisma.memeberTeam.createMany({
    data: [
      // member Tristan in team adeleric
      {
        id: 1,
        memberID: 1,
        teamID: 1,
        regDate: new Date(2024,10,27),
        type: 'Admin',
      },

      {
        id: 2,
        memberID: 1,
        teamID: 1,
        regDate: new Date(2024,10,27),
        type: 'Admin',
      },

      {
        id: 3,
        memberID: 1,
        teamID: 1,
        regDate: new Date(2024,10,27),
        type: 'Admin',
      },
      // member Japer in team Faze
      {
        id: 4,
        memberID: 2,
        teamID: 2,
        regDate: new Date(2024,10,27),
        type: 'Player',
      },
      // member giel in team Harde kern
      {
        id: 5,
        memberID: 3,
        teamID: 3,
        regDate: new Date(2024,10,27),
        type: 'Coach',
      },
    ],
  });

  //   // seed TeamTournament
  //   // ===================
  await prisma.teamTournament.createMany({
    data: [
      {
        id: 1,
        teamID: 1,
        tournamentID: 1,
        registrationDate: new Date(2024,10,27),
      },
      {
        id: 2,
        teamID: 2,
        tournamentID: 2,
        registrationDate: new Date(2024,10,27),
      },
      {
        id: 3,
        teamID: 3,
        tournamentID: 2,
        registrationDate: new Date(2024,10,27),
      },
    ],
  });

  await prisma.memeberTournament.createMany({
    data: [
      {
        id: 1,
        memberID: 1,
        tournamentID: 3,
        registrationDate: new Date(2024,10,27),
      },
      {
        id: 2,
        memberID: 2,
        tournamentID: 3,
        registrationDate: new Date(2024,10,27),
      },
      {
        id: 3,
        memberID: 3,
        tournamentID: 3,
        registrationDate: new Date(2024,10,27),
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
