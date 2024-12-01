import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { Tournament,TournamentCreateInput,TournamentUpdateInput } from '../types/tournament';
// import Role from '../core/roles';

const TOURNAMENT_SELECT = {
  id: true,
  name: true,
  description: true,
  game: true,
  date: true,
  priceMoney: true,
  maker: {
    select: {
      id: true,
      name: true,
    },
  },
};
export const getAll = async (memberId: number): Promise<Tournament[]> => {
  return prisma.tournament.findMany({
    where: {makerID: memberId},
    select: TOURNAMENT_SELECT,
  });
};

export const getById = async (id: number,memberId: number): Promise<Tournament> => {
  const tournaments = await prisma.tournament.findUnique({
    where: {
      id,
      makerID: memberId,
    },
    select: TOURNAMENT_SELECT,
  });

  if (!tournaments) {
    throw ServiceError.notFound('No tournament with this id exists');
  }

  return tournaments;
};

export const create = async (Tournament: TournamentCreateInput): Promise<Tournament> => {
  return await prisma.tournament.create({
    data: Tournament,
    include: {
      maker: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

export const updateById = async (
  id: number, changes: TournamentUpdateInput): Promise<Tournament> => {
  return prisma.tournament.update({
    where: {
      id,
    },
    data: changes,
    include: {
      maker: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

export const deleteById = async (id: number, memberId:number): Promise<void> => {
  await prisma.tournament.delete({
    where: {
      id,
      makerID: memberId,
    },
  });
};
