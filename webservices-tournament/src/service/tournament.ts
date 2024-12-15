import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { Tournament,TournamentCreateInput,TournamentUpdateInput } from '../types/tournament';
import handleDBError from './_handleDBError';
import { checkIfTournamentExists } from './team';
// import Role from '../core/roles';

const TOURNAMENT_SELECT = {
  id: true,
  maker: {
    select: {
      id: true,
      name: true,
    },
  },
  name: true,
  description: true,
  game: true,
  priceMoney: true,
  date: true,
};
export const getAll = async (): Promise<Tournament[]> => {
  try {
    return prisma.tournament.findMany({
      select: TOURNAMENT_SELECT,
    });
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const getTournamentsByMakerId = async (makerId: number) => {
  return prisma.tournament.findMany({
    where: {
      makerID: makerId,
    },
    select: TOURNAMENT_SELECT,
  });
};

export const getById = async (id: number): Promise<Tournament> => {
  try {
    const tournaments = await prisma.tournament.findUnique({
      where: {
        id,
      },
      select: TOURNAMENT_SELECT,
    });
  
    if (!tournaments) {
      throw ServiceError.notFound('No tournament with this id exists');
    }
  
    return tournaments;
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const create = async (Tournament: TournamentCreateInput): Promise<Tournament> => {
  try {
    return await prisma.tournament.create({
      data: Tournament,
      select: TOURNAMENT_SELECT,
    });
  } catch (error: any) {
    throw handleDBError(error);
  }
};

export const updateById = async (
  id: number, makerID: number ,changes: TournamentUpdateInput): Promise<Tournament> => {
  try {
    await checkIfTournamentExists(id);
    const tournaments = await prisma.tournament.findFirst({
      where: {
        id,
        makerID,
      },
    });
  
    if (!tournaments) {
      throw ServiceError.validationFailed('You are not the maker of this tournament');
    }

    return prisma.tournament.update({
      where: {
        id,
        makerID,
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
  } catch (error: any) {
    throw handleDBError(error);
  }
};

export const deleteById = async (id: number, memberId:number): Promise<void> => {
  try {
    await checkIfTournamentExists(id);
    const tournaments = await prisma.tournament.findFirst({
      where: {
        id,
        makerID: memberId,
      },
    });
  
    if (!tournaments) {
      throw ServiceError.validationFailed('You are not the maker of this tournament');
    }

    await prisma.tournament.delete({
      where: {
        id,
        makerID: memberId,
      },
    });
  } catch (error:any) {
    throw handleDBError(error);
  }
};
