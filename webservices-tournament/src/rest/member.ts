import Router from '@koa/router';
import * as MemberService from '../service/member';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { CreateMemberRequest,
  CreateMemberResponse,
  GetAllMembersResponse,
  GetMemberByIdResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
} from '../types/member';
import type { IdParams } from '../types/common';

const getAllMembers = async (ctx: KoaContext<GetAllMembersResponse>) => {
  const Member = await MemberService.getAll();
  ctx.body = {
    items: Member,
  };
};

const createMembers = async (
  ctx: KoaContext<CreateMemberResponse, void, CreateMemberRequest> ) => {
  const newMember = await MemberService.create({
    ...ctx.request.body,
    birthdate: new Date(ctx.request.body.birthdate),
  });
  ctx.body = newMember;
};

const getMembersById = async (ctx: KoaContext<GetMemberByIdResponse, IdParams>) => {
  ctx.body = await MemberService.getById(Number(ctx.params.id));
};

const updateMembersById = async (
  ctx: KoaContext<UpdateMemberResponse,IdParams,UpdateMemberRequest> ) => {
  ctx.body = await MemberService.updateById(
    Number(ctx.params.id),{...ctx.request.body,
      birthdate: new Date(ctx.request.body.birthdate),
    });
};

const deleteMembers = async (ctx: KoaContext<void, IdParams>) => {
  await MemberService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/members',
  });

  router.get('/', getAllMembers);
  router.post('/', createMembers);
  router.get('/:id', getMembersById);
  router.put('/:id', updateMembersById);
  router.delete('/:id', deleteMembers);

  parent.use(router.routes()).use(router.allowedMethods());
};
