import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { GetAllTeamsInTournamentResponse
  , GetSpecificTeamInTournamentResponse
  , Team
  , TeamCreateInput
  , TeamUpdateInput } from '../types/team';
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
      select: TEAM_SELECT,
    });

    if (!team) {
      throw  ServiceError.notFound('No team with this id exists');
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
      throw ServiceError.conflict('A team with this name already exists');
    }
    return await prisma.team.create({
      data: team,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (
  teamId: number, memberId: number, changes: TeamUpdateInput): Promise<Team> => {
  try {
    const existingTeamName = await prisma.team.findFirst({
      where: {
        name:changes.name,
      },
    });

    if(existingTeamName){
      throw ServiceError.conflict('A team with this name already exists.');
    }

    const memberTeam = await prisma.memberTeam.findFirst({
      where: {
        teamID: teamId,
        memberID: memberId,
      },
    });

    if (!memberTeam) {
      throw ServiceError.notFound('The member is not part of this team.');
    }

    if (memberTeam.type !== 'Admin') {
      throw ServiceError.forbidden('You are not authorized to perform this action.');
    }

    return await prisma.team.update({
      where: {
        id: teamId,
      },
      data: changes,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (teamId: number, memberId: number): Promise<void> => {
  try {
    const memberTeam = await prisma.memberTeam.findFirst({
      where: {
        teamID: teamId,
        memberID: memberId,
      },
    });

    if (!memberTeam) {
      throw ServiceError.notFound('The member is not part of this team.');
    }

    if (memberTeam.type !== 'Admin') {
      throw ServiceError.forbidden('You are not authorized to perform this action.');
    }

    await prisma.team.delete({
      where: {
        id: teamId,
      },
    });

  } catch (error) {
    throw handleDBError(error);
  }
};

//TeamTournament
export const checkIfTournamentExists = async (id: number): Promise<void> => {
  try {
    const existingTournament = await prisma.tournament.findUnique({
      where: {
        id,
      },
    });

    if(!existingTournament){
      throw ServiceError.notFound('No tournament with this id exists');
    }
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const checkIfMemberCanManageTeam = async (memberId: number, teamId: number): Promise<void> => {
  const isAdmin = await prisma.memberTeam.findFirst({
    where: {
      teamID: teamId,
      memberID: memberId,
      OR: [
        {type: 'Admin'},
        {type: 'Coach'},
      ],
    },
  });
  if (!isAdmin) {
    throw ServiceError.forbidden('You do not have permission to manage this team.');
  }
};

export const getAllTeamsInTournament = async (id: number):Promise<GetAllTeamsInTournamentResponse> => {
  try {
    await checkIfTournamentExists(id);
    const teams = await prisma.teamTournament.findMany({
      where: {
        tournamentID: id,
      },
      select: {
        team: {
          select: TEAM_SELECT,
        },
        registrationDate:true,
      },
    });
    return {
      items: teams.map((teamTournament) => ({
        ...teamTournament.team,
        registrationDate: teamTournament.registrationDate,
      })),
    };

  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const getSpecificTeamInTournament = async (tournamentId: number, teamId:number): 
Promise<GetSpecificTeamInTournamentResponse> => {
  try {
    await checkIfTournamentExists(tournamentId);

    const teamTournament = await prisma.teamTournament.findFirst({
      where: {
        tournamentID: tournamentId,
        teamID:teamId,
      },
      select: {
        team: {
          select: TEAM_SELECT,
        },
        registrationDate: true,
      },
    });

    if (!teamTournament) {
      throw ServiceError.notFound('No team with this id exists in the tournament');
    }

    return {... teamTournament.team,
      registrationDate: teamTournament?.registrationDate,
    };
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const registerTeamToTournament = 
async (tournamentId: number, teamId: number): Promise<GetSpecificTeamInTournamentResponse> => {
  try {
    await checkIfTournamentExists(tournamentId);
    // Controleer of het team al is geregistreerd
    const existingEntry = await prisma.teamTournament.findFirst({
      where: {
        tournamentID: tournamentId,
        teamID: teamId,
      },
    });
    if (existingEntry) {
      throw ServiceError.conflict('This team is already part of the tournament');
    }

    // Registreer het team
    const teamTournament = await prisma.teamTournament.create({
      data: {
        tournamentID: tournamentId,
        teamID: teamId,
      },
      select: {
        team: {
          select: TEAM_SELECT,
        },
        registrationDate: true,
      },
    });

    return {... teamTournament.team,
      registrationDate: teamTournament?.registrationDate,
    };
  } catch (error) {
    throw handleDBError(error);
  }
};

export const checkTeamOutOfTournament = async (tournamentId: number, teamID: number): Promise<void> => {
  await checkIfTournamentExists(tournamentId);
  const existingEntry = await prisma.teamTournament.findFirst({
    where: {
      tournamentID: tournamentId,
      teamID,
    },
    select: {
      id: true,
    },
  });
  if (!existingEntry) {
    throw ServiceError.notFound('Team is not registered in this tournament.');
  }

  await prisma.teamTournament.delete({
    where: {
      id: existingEntry.id,
    },
  });
};

