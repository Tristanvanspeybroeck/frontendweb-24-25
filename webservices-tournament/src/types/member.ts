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
export interface MemberUpdateInput extends Pick<MemberCreateInput, 'name'|'email'|'password'> {}

export interface CreateMemberRequest extends MemberCreateInput {}
export interface UpdateMemberRequest extends MemberUpdateInput {}

export interface GetAllMembersResponse extends ListResponse<PublicMember> {}
export interface GetMemberByIdResponse extends PublicMember {}
export interface CreateMemberResponse extends GetMemberByIdResponse {}
export interface UpdateMemberResponse extends GetMemberByIdResponse {}
export interface GetMemberRequest {
  id: number | 'me'
}
