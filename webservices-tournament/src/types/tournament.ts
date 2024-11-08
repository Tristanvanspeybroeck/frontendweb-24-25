import type { Decimal } from '@prisma/client/runtime/library';
import type { Entity,ListResponse } from './common';
import type { Member } from './member';

export interface Tournament extends Entity {
  name: string;
  description: string | null;
  game: string;
  priceMoney: Decimal | null;
  date: Date;
  maker: Pick<Member, 'id' | 'name'>;
}

export interface TournamentCreateInput {
  name: string;
  makerID: number
  description: string | null;
  game: string;
  priceMoney: Decimal | null;
  date: Date;
}
export interface TournamentUpdateInput extends TournamentCreateInput {}

export interface CreateTournamentRequest extends TournamentCreateInput {}
export interface UpdateTournamentRequest extends TournamentUpdateInput {}

export interface GetAllTournamentsResponse extends ListResponse<Tournament> {}
export interface GetTournamentByIdResponse extends Tournament {}
export interface CreateTournamentResponse extends GetTournamentByIdResponse {}
export interface UpdateTournamentResponse extends GetTournamentByIdResponse {}
