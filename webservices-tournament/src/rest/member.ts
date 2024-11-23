import Router from '@koa/router';
import * as MemberService from '../service/member';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { CreateMemberRequest,
  GetAllMembersResponse,
  GetMemberByIdResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
} from '../types/member';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';

// eerst validatie en fout afhandeling toevoegen
// vooral Registreren af werken

const getAllMembers = async (ctx: KoaContext<GetAllMembersResponse>) => {
  const Member = await MemberService.getAll();
  ctx.body = {
    items: Member,
  };
};

getAllMembers.validationScheme = null;

const createMembers = async (
  ctx: KoaContext<string, void, CreateMemberRequest> ) => {
  const newMember = await MemberService.register({
    ...ctx.request.body,
    birthdate: new Date(ctx.request.body.birthdate),
  });
  ctx.body = newMember;
};

createMembers.validationScheme = {
  body: {
    name: Joi.string()
      .alphanum()
      .min(3),
    email: Joi.string()
      .email({ minDomainSegments: 2, tlds: { allow: ['be','com', 'net'] } }),
    birthdate: Joi.date().iso().less('now'),
    password: Joi.string()
      .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')),
  },
};

const getMembersById = async (ctx: KoaContext<GetMemberByIdResponse, IdParams>) => {
  ctx.body = await MemberService.getById(Number(ctx.params.id));
};

getMembersById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const updateMembersById = async (
  ctx: KoaContext<UpdateMemberResponse,IdParams,UpdateMemberRequest> ) => {
  ctx.body = await MemberService.updateById(
    Number(ctx.params.id),{...ctx.request.body,
    });
};

updateMembersById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
  body:{
    name: Joi.string()
      .alphanum()
      .min(3),
    email: Joi.string()
      .email({ minDomainSegments: 2, tlds: { allow: ['be','com', 'net'] } }),
    password: Joi.string()
      .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).optional(),
  },
};

const deleteMembers = async (ctx: KoaContext<void, IdParams>) => {
  await MemberService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

deleteMembers.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/members',
  });

  router.get('/', validate(getAllMembers.validationScheme),getAllMembers);
  router.post('/', validate(createMembers.validationScheme),createMembers);
  router.get('/:id', validate(getMembersById.validationScheme),getMembersById);
  router.put('/:id', validate(updateMembersById.validationScheme),updateMembersById);
  router.delete('/:id', validate(deleteMembers.validationScheme),deleteMembers);

  parent.use(router.routes()).use(router.allowedMethods());
};
