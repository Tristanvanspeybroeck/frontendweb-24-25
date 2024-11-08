import type { Decimal } from '@prisma/client/runtime/library';
import type { Entity } from './common';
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
export interface TounamentUpdateInput extends TournamentCreateInput {}
