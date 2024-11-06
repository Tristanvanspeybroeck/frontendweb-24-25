import { prisma } from '../data';
import { TOURNAMENTS } from '../data/mock_data';

const TOURNAMENT_SELECT = {
  id: true,
  makerID: {
    select:{
      id: true,
      name: true,
    },
  },
  name: true,
  description: true,
  game:true,
  date:true,
  priceMoney:true,
};
export const getAll = async () => {
  return prisma.tournament.findMany({
    select: TOURNAMENT_SELECT,
  });
};

export const getById = async (id: number) => {
  const tournaments = await prisma.tournament.findUnique({
    where: {
      id,
    },
    select: TOURNAMENT_SELECT,    
  });

  if (!tournaments) {
    throw new Error('No tournament with this id exists');
  }

  return tournaments;
};

export const create = async ({ name,makerID,description,game, priceMoney, date }: any) => {
  return prisma.tournament.create({
    data: {
      name,
      makerID,
      description,
      game,
      priceMoney,
      date,
    },
  });
};

export const updateById = async (id: number, {name,makerID,description,game, priceMoney, date }: any )=> {
  return prisma.tournament.update({
    where:{
      id,
    },
    data: {
      name,
      makerID,
      description,
      game,
      priceMoney,
      date,
    },
  });
};

export const deleteById = async (id: number) => {
  await prisma.tournament.delete({
    where: {
      id,
    },
  });
};
