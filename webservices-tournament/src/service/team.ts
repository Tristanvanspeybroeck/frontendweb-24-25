import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { Team, TeamCreateInput, TeamUpdateInput } from '../types/team';
import handleDBError from './_handleDBError';

const TEAM_SELECT = {
  id: true,
  name: true,
};

export const getAll = async (): Promise<Team[]> => {
  try {
    const teams = await prisma.team.findMany({
      select: TEAM_SELECT,
    });

    if(teams.length === 0){
      throw ServiceError.notFound('No teams were found.');
    }

    return teams;
  } catch (error) {
    throw handleDBError(error);
  }
};

export const getById = async (id: number): Promise<Team> => {
  try {
    const team = await prisma.team.findUnique({
      where: {
        id,
      },
    });

    if (!team) {
      throw  ServiceError.notFound('No Team with this id exists');
    }

    return team;
  } catch (error) {
    throw handleDBError(error);
  }
};

export const create = async (team: TeamCreateInput): Promise<Team> => {
  try {
    const existingTeamName = await prisma.team.findFirst({
      where: {
        name:team.name,
      },
    });

    if(existingTeamName){
      throw ServiceError.conflict('A team with this name already exists.');
    }
    return await prisma.team.create({
      data: team,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (
  id: number, changes: TeamUpdateInput,
): Promise<Team> => {
  try {
    const existingTeamName = await prisma.team.findFirst({
      where: {
        name:changes.name,
      },
    });

    if(existingTeamName){
      throw ServiceError.conflict('A team with this name already exists.');
    }
    return await prisma.team.update({
      where: {
        id,
      },
      data: changes,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (id: number): Promise<void> => {
  try {
    await prisma.team.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};
