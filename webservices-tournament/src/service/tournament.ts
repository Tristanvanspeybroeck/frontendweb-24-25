import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { Tournament,TournamentCreateInput,TournamentUpdateInput } from '../types/tournament';
import handleDBError from './_handleDBError';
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
export const getAll = async (memberId: number): Promise<Tournament[]> => {
  try {
    return prisma.tournament.findMany({
      where: {makerID: memberId},
      select: TOURNAMENT_SELECT,
    });
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const getById = async (id: number,memberId: number): Promise<Tournament> => {
  try {
    const tournaments = await prisma.tournament.findUnique({
      where: {
        id,
        makerID: memberId,
      },
      select: TOURNAMENT_SELECT,
    });
  
    if (!tournaments) {
      throw ServiceError.notFound('No tournament found');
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

export const updateById = async (
  id: number, makerID: number ,changes: TournamentUpdateInput): Promise<Tournament> => {
  try {

    const tournaments = await prisma.tournament.findFirst({
      where: {
        id,
        makerID,
      },
    });
  
    if (!tournaments) {
      throw ServiceError.notFound('No tournament found');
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
    const existingTournament = await prisma.tournament.findUnique({
      where: {
        id,
        makerID: memberId,
      },
    });

    if(!existingTournament){
      throw ServiceError.notFound('No tournament was found');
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
