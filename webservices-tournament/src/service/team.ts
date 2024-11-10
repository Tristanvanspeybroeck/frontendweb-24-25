import { prisma } from '../data';
import type { Team, TeamCreateInput, TeamUpdateInput } from '../types/team';

const TEAM_SELECT = {
  id: true,
  name: true,
};
export const getAll = async (): Promise<Team[]> => {
  return prisma.team.findMany({
    select: TEAM_SELECT,
  });
};

export const getById = async (id: number): Promise<Team> => {
  const Team = await prisma.team.findUnique({
    where: {
      id,
    },
  });

  if (!Team) {
    throw new Error('No Team with this id exists');
  }

  return Team;
};

export const create = async (Team: TeamCreateInput): Promise<Team> => {
  return prisma.team.create({
    data: Team,
  });
};

export const updateById = async (
  id: number, changes: TeamUpdateInput): Promise<Team> => {
  return prisma.team.update({
    where: {
      id,
    },
    data: changes,
  });
};

export const deleteById = async (id: number): Promise<void> => {
  await prisma.team.delete({
    where: {
      id,
    },
  });
};
