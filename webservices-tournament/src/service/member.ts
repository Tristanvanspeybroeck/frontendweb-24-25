import jwt from 'jsonwebtoken';
import { generateJWT, verifyJWT } from '../core/jwt';
import { hashPassword, verifyPassword } from '../core/password';
import Role from '../core/roles';
import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { SessionInfo } from '../types/auth';
import type { Member, MemberUpdateInput, PublicMember, MemberCreateInput, 
  GetSpecificMemberByTeamIdResponse, 
  GetMembersByTeamIdResponse,
  UpdateMemberInTeamResponse,
  GetAllMembersInTournamentResponse,
  GetSpecificMemberInTournamentResponse,
  RegisterMemberInTournamentResponse,
  checkMemberOutOfTournamentResponse} from '../types/member';
import handleDBError from './_handleDBError';
// const MEMBERTEAM_SELECT = {
//   id: true,
//   name: true,
//   email: true,
//   birthdate: true,
//   memberTeam: {
//     select: {
//       type: true,
//       regDate: true,
//     },
//   },
// };

const MEMBER_SELECT = {
  id: true,
  name: true,
  email: true,
  birthdate: true,
};
export const checkAndParseSession = async(authHeader?:string):Promise<SessionInfo> => {
  if(!authHeader){
    throw ServiceError.unauthorized('you need to be signed in');
  }
  if(!authHeader.startsWith('Bearer')){
    throw ServiceError.unauthorized('Invalid authentication token');
  }
  const authToken = authHeader.substring(7);

  try{
    const {roles, sub} = await verifyJWT(authToken);
    return {memberId: Number(sub), roles};
  }catch (error:any){
    if( error instanceof jwt.TokenExpiredError){
      throw ServiceError.unauthorized('The token has expired');
    }
    if(error instanceof jwt.JsonWebTokenError){
      throw ServiceError.unauthorized(`Invalid token : ${error.message}`);
    }else{
      throw ServiceError.unauthorized(`Invalid token : ${error.message}`);
    }
  }
};

export const checkRole=(role:string, roles:string[]) => {
  const hasPermission = roles.includes(role);
  if(!hasPermission){
    throw ServiceError.forbidden('You are not allowed to view this part of the application');
  }
};

const makeExposedMember = ({ id, name, email,birthdate }: Member): PublicMember => ({
  id,
  name,
  email,
  birthdate,  
});

export const login = async (
  email: string,
  password: string,
):Promise<string> => {
  const member = await prisma.memeber.findUnique({where: {email}});

  if (!member) {
    // DO NOT expose we don't know the member
    throw ServiceError.unauthorized(
      'The given email and password do not match',
    );
  }

  const passwordValid = await verifyPassword(password, member.password_hash);

  if(!passwordValid){
    // DO NOT expose we know the member but invalid password
    throw ServiceError.unauthorized(
      'The given email and password do not match',
    );
  }

  return await generateJWT(member);
};

export const register = async ({
  name,
  email,
  birthdate,
  password}:MemberCreateInput):Promise<string> => {
  try {
    const existingMember = await prisma.memeber.findFirst({
      where: {
        name,
      },
    });

    if(existingMember){
      throw ServiceError.conflict('This name is already in use');
    }
    const passwordHash = await hashPassword(password);
  
    const member = await prisma.memeber.create({
      data: {
        name,
        email,
        birthdate,
        password_hash: passwordHash,
        roles: JSON.stringify([Role.MEMBER]), 
      },
    });

    if(!member){
      throw ServiceError.internalServerError(
        'An unexpected error occured when creating the member',
      );
    }
  
    return await generateJWT(member);
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const getAll = async (): Promise<PublicMember[]> => {
  const members = await prisma.memeber.findMany();
  return members.map(makeExposedMember);
};

export const getById = async (id: number): Promise<PublicMember> => {
  const member = await prisma.memeber.findUnique({
    where: {
      id,
    },
  });

  if (!member) {
    throw ServiceError.notFound('No member with this id exists');
  }

  return makeExposedMember(member);
};

export const updateById = async (
  id: number, changes: MemberUpdateInput): Promise<PublicMember> => {
  try {
    const updates: any = { ...changes }; // Maak een kopie van de wijzigingen
  
    // Controleer of er een wachtwoord wordt meegegeven
    if (changes.password) {
      // Hash het wachtwoord en sla het op onder de juiste database-kolom
      updates.password_hash = await hashPassword(changes.password);
      delete updates.password; // Verwijder de ruwe password-string
    }
  
    const member = await prisma.memeber.update({
      where: { id },
      data: updates, // Gebruik het updates-object
      select: MEMBER_SELECT,
    });
  
    return member;
  } catch (error: any) {
    throw handleDBError(error);
  }
};

const checkIfMemberIsLastAdminInOtherTeams = async (memberID: number) => {
  const memberTeams = await prisma.memeberTeam.findMany({
    where: {
      memberID,
      type: 'Admin',
    },
    select: {
      teamID: true,
    },
  });

  for (const team of memberTeams) {
    const adminCount = await prisma.memeberTeam.count({
      where: {
        teamID: team.teamID,
        type: 'Admin',
      },
    });

    if (adminCount === 1) {
      throw ServiceError.conflict('Cannot delete this member because they are the only admin in one of their teams.');
    }
  }
};

export const deleteById = async (id: number): Promise<void> => {
  try {
    const existinMember = await prisma.memeber.findUnique({
      where: {id},
    });

    if(!existinMember){
      throw ServiceError.notFound('No member with this id found');
    }
    await checkIfMemberIsLastAdminInOtherTeams(id);
    
    await prisma.memeber.delete({
      where: { id },
    });
  } catch (error: any) {
    throw handleDBError(error);
  }
};

//TeamMember
export const getMembersByTeamId = async (teamId: number): Promise<GetMembersByTeamIdResponse> => {
  try {
    const exsistingTeam = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
    });

    if(!exsistingTeam){
      throw ServiceError.notFound('No team found with this id');
    }
    const teamMembers = await prisma.memeberTeam.findMany({
      where: {
        teamID: teamId,
      },
      select: {
        member: {
          select: MEMBER_SELECT,
        },
        type: true,
        regDate: true,
      },
    });

    return {
      items: teamMembers.map((teamMember) => ({
        ...teamMember.member,
        type: teamMember.type,
        regDate: teamMember.regDate,
      })),
    };
  } catch (error: any) {
    throw handleDBError(error);
  }
};

export const getSpecificMemberByTeamId = async (teamId: number, memberId: number): 
Promise<GetSpecificMemberByTeamIdResponse> => {
  try {
    const exsistingTeam = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
    });

    if(!exsistingTeam){
      throw ServiceError.notFound('No team found with this id');
    }

    const teamMember = await prisma.memeberTeam.findFirst({
      where: {
        teamID: teamId,
        memberID: memberId,
      },
      select: {
        member: {
          select: MEMBER_SELECT,
        },
        type: true,
        regDate: true,
      },
    });

    if(!teamMember){
      throw ServiceError.notFound('No member with this ID found in this team');
    }

    return {... teamMember.member,
      type: teamMember.type,
      regDate: teamMember.regDate,
    };
  } catch (error:any) {
    throw handleDBError(error);
  }
};

export const registerMemberInTeam = async (
  teamID: number,
  memberID: number,
  type: string,
): Promise<{ message: string }> => {
  try {
    const exsistingTeam = await prisma.team.findUnique({
      where: {
        id: teamID,
      },
    });

    if(!exsistingTeam){
      throw ServiceError.notFound('No team found with this id');
    }

    const existingMemberTeam = await prisma.memeberTeam.findFirst({
      where: {
        teamID,
        memberID,
      },
    });

    if (existingMemberTeam) {
      throw ServiceError.conflict('This member already exists in this team.');
    }

    await prisma.memeberTeam.create({
      data: {
        memberID,
        teamID,
        type,
      },
    });

    return { message: 'Member successfully added to the team.' };
  } catch (error: any) {
    throw handleDBError(error);
  }
};

export async function updateMemberInTeam(teamID:number, memberID: number,type:string, loggedInMemberID:number)
  :Promise<UpdateMemberInTeamResponse> {
  try {

    const exsistingTeam = await prisma.team.findUnique({
      where: {
        id: teamID,
      },
    });

    if(!exsistingTeam){
      throw ServiceError.notFound('No team found with this id');
    }

    const existingMemberTeam = await prisma.memeberTeam.findFirst({
      where: {
        teamID,
        memberID,
      },
    });

    if (!existingMemberTeam) {
      throw ServiceError.conflict('No member with this id found in this team.');
    }

    const isAdminInTeam = await prisma.memeberTeam.findFirst({
      where: {
        teamID,
        memberID: loggedInMemberID,
        type: 'Admin',
      },
    });

    if (!isAdminInTeam) {
      throw ServiceError.forbidden('Only admins can update the member type');
    }

    const updatedMember = await prisma.memeberTeam.update({
      where: {
        id: existingMemberTeam.id,
      },
      select: {
        member: {
          select: MEMBER_SELECT,
        },
        type: true,
        regDate: true,
      },
      data: {
        type,
      },
    });

    return {... updatedMember.member,
      type: updatedMember.type,
      regDate: updatedMember.regDate,
    };

  } catch (error:any) {
    throw handleDBError(error);
  }
}

export async function checkMemberOutOfTeam(teamID: number, memberId: number): Promise<{message: string}> {
  try {

    const existingTeam = await prisma.team.findUnique({
      where: {
        id: teamID,
      },
    });

    if(!existingTeam){
      throw ServiceError.notFound('No Team with this id was found.');
    }
    const existingMemberTeam = await prisma.memeberTeam.findFirst({
      where: {
        teamID,
        memberID: memberId,
      },
    });

    if (!existingMemberTeam) {
      throw ServiceError.conflict('No member with this id found in this team.');
    }

    if(existingMemberTeam.type === 'Admin'){
      await checkIfMemberIsLastAdminInSpecificTeam(teamID);
    }

    await prisma.memeberTeam.delete({
      where: {
        id: existingMemberTeam.id,
      },
    });

    return { message: 'Member successfully deleted out of the team.' };
  } catch (error: any) {
    throw handleDBError(error);
  }
}

const checkIfMemberIsLastAdminInSpecificTeam = async (teamID: number): Promise<void> => {
  // Controleer of de member de enige admin is in dit specifieke team
  const adminCount = await prisma.memeberTeam.count({
    where: {
      teamID,
      type: 'Admin',
    },
  });

  if (adminCount === 1) {
    throw ServiceError.conflict('Cannot delete this member because they are the only admin in the team.');
  }
};

//MemberTournament
export async function GetAllMembersInTournament(tournamentID: number): Promise<GetAllMembersInTournamentResponse> {
  try {
    const memberTournamnts = await prisma.memeberTournament.findMany({
      where: {
        tournamentID,
      },
      select: {
        member: {
          select: MEMBER_SELECT,
        },
        registrationDate: true,
      },
    });

    return {
      items: memberTournamnts.map((memberTourn) => ({
        ...memberTourn.member,
        registrationDate: memberTourn.registrationDate,
      })),
    };
  } catch (error:any) {
    throw handleDBError(error);
  }
}

export async function GetSpecificMemberInTournament(tournamentID:number, memberID: number): 
Promise<GetSpecificMemberInTournamentResponse> {
  try {
    const existingMember = await prisma.memeber.findFirst({
      where: {
        id: memberID,
      },
    });

    if(!existingMember){
      throw ServiceError.notFound('Member with this id does not exist');
    }
    const memberTourn = await prisma.memeberTournament.findFirst({
      where: {
        tournamentID,
        memberID,
      },
      select: {
        member: {
          select: MEMBER_SELECT,
        },
        registrationDate: true,
      },
    });

    if(!memberTourn){
      throw ServiceError.notFound('No member with this id found in tournament');
    }

    return {
      ...memberTourn.member,
      registrationDate: memberTourn?.registrationDate,
    };
  } catch (error:any) {
    throw handleDBError(error);
  }
}

export const registerMemberInTournament = async (
  tournamentID: number,
  memberID: number,
): Promise<RegisterMemberInTournamentResponse> => {
  try {
    const existingMemberTournament = await prisma.memeberTournament.findFirst({
      where: {
        tournamentID,
        memberID,
      },
    });

    if (existingMemberTournament) {
      throw ServiceError.conflict('This member already exists in this team.');
    }

    await prisma.memeberTournament.create({
      data: {
        tournamentID,
        memberID,
      },
    });

    return { message: 'Member successfully added to the team.' };
  } catch (error: any) {
    throw handleDBError(error);
  }
};

export const checkMemberOutOfTournament = async (tournamentID:number, memberID:number):
Promise<checkMemberOutOfTournamentResponse> => {
  try {
    //overbodig want je moet ingelogd zijn dus member bestaat zeker en vast al
    // const exsistingMember = await prisma.memeber.findUnique({
    //   where: {
    //     id: memberID,
    //   },
    // });

    // if(!exsistingMember){
    //   throw ServiceError.notFound('No member found with this id');
    // }

    const existingMemberTournament = await prisma.memeberTournament.findFirst({
      where: {
        tournamentID,
        memberID,
      },
    });

    if (!existingMemberTournament) {
      throw ServiceError.notFound('No member with this id found in tournament');
    }

    await prisma.memeberTournament.delete({
      where: {
        id: existingMemberTournament.id,
      },
    });

    return {message: 'Member succesfully checked out of tournament'};
  } catch (error:any) {
    throw handleDBError(error);
  }
};
