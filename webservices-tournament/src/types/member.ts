import type { Entity,ListResponse } from './common';

export interface Member extends Entity {
  name: string;
  email: string;
  birthdate: Date;
}

export interface MemberCreateInput {
  name: string;
  email: string;
  birthdate: Date;
}
export interface MemberUpdateInput extends MemberCreateInput {}

export interface CreateMemberRequest extends MemberCreateInput {}
export interface UpdateMemberRequest extends MemberUpdateInput {}

export interface GetAllMembersResponse extends ListResponse<Member> {}
export interface GetMemberByIdResponse extends Member {}
export interface CreateMemberResponse extends GetMemberByIdResponse {}
export interface UpdateMemberResponse extends GetMemberByIdResponse {}
