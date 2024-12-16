import type { Prisma } from '@prisma/client';
import type { Entity,ListResponse } from './common';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}
export interface Member extends Entity {
  name: string;
  email: string;
  birthdate: Date;
  password_hash: string;
  roles: Prisma.JsonValue;
}

export interface PublicMember extends Pick<Member,'id'|'name'|'email'|'birthdate'>{}

export interface MemberCreateInput {
  name: string;
  email: string;
  birthdate: Date;
  password:string;
}
export interface MemberUpdateInput extends Partial<Pick<MemberCreateInput, 'name'|'email'|'password'>> {}

export interface RegisterMemberRequest extends MemberCreateInput {}
export interface UpdateMemberRequest extends Pick<RegisterMemberRequest, 'name'|'email'> {}

export interface GetAllMembersResponse extends ListResponse<PublicMember> {}
export interface GetMemberByIdResponse extends PublicMember {}
export interface RegisterMemberResponse extends GetMemberByIdResponse {}
export interface UpdateMemberResponse extends GetMemberByIdResponse {}
export interface GetMemberRequest {
  id: number | 'me'
}

export interface GetMembersByTeamIdResponse extends ListResponse<GetSpecificMemberByTeamIdResponse>{}
//TeamMember
export interface GetSpecificMemberByTeamIdResponse extends PublicMember {
  type: string
  regDate: Date
}
export interface RegisterMemberInTeamRequest {
  type: string;
}
export interface UpdateMemberInTeamRequest extends Entity{
  type: string
}
export interface UpdateMemberInTeamResponse extends GetSpecificMemberByTeamIdResponse{}
export interface RegisterMemberInTeamResponse extends GetSpecificMemberByTeamIdResponse{}
export interface CheckOutMemberInTeamResponse {
  message: string;
}
//MemberTournament
export interface GetSpecificMemberInTournamentResponse extends PublicMember{
  registrationDate: Date
}

export interface GetAllMembersInTournamentResponse extends ListResponse<GetSpecificMemberInTournamentResponse>{}
export interface RegisterMemberInTournamentResponse extends GetSpecificMemberInTournamentResponse{}
export interface checkMemberOutOfTournamentResponse {
  message: string
}
