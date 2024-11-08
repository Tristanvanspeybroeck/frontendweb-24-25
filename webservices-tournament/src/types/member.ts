import type { Entity } from './common';

export interface Member extends Entity {
  name: string ;
  email: string ;
  birthdate: Date;
}
