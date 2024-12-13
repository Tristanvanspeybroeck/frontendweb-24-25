import type { Entity,ListResponse } from './common';

export interface Team extends Entity {
  name: string;
}

export interface TeamCreateInput {
  name: string;
}
export interface TeamUpdateInput extends TeamCreateInput {}

export interface CreateTeamRequest extends TeamCreateInput {}
export interface UpdateTeamRequest extends TeamUpdateInput {}

export interface GetAllTeamsResponse extends ListResponse<Team> {}
export interface GetTeamByIdResponse extends Team {}
export interface CreateTeamResponse extends GetTeamByIdResponse {}
export interface UpdateTeamResponse extends GetTeamByIdResponse {}
// TeamTournament
export interface GetSpecificTeamInTournamentResponse extends Team {
  registrationDate: Date
}
export interface GetAllTeamsInTournamentResponse extends ListResponse<GetSpecificTeamInTournamentResponse>{}

