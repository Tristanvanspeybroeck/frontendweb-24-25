import Router from '@koa/router';
import * as MemberService from '../service/member';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { RegisterMemberRequest,
  GetAllMembersResponse,
  GetMemberByIdResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
  LoginResponse,
  GetMemberRequest,
} from '../types/member';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication, makeRequireRole } from '../core/auth';
import Role from '../core/roles';
import type { Next } from 'koa';
import { authDelay } from '../core/auth';
// eerst validatie en fout afhandeling toevoegen
// vooral Registreren af werken

const checkMemberId = (ctx: KoaContext<unknown, GetMemberRequest>, next: Next) => {
  const { memberId, roles } = ctx.state.session;
  const { id } = ctx.params;

  // You can only get our own data unless you're an admin
  if (id !== 'me' && id !== memberId && !roles.includes(Role.ADMIN)) {
    return ctx.throw(
      403,
      'You are not allowed to view this user\'s information',
      { code: 'FORBIDDEN' },
    );
  }
  return next();
};

const getAllMembers = async (ctx: KoaContext<GetAllMembersResponse>) => {
  const Member = await MemberService.getAll();
  ctx.body = {
    items: Member,
  };
};

getAllMembers.validationScheme = null;

const registerMembers = async (
  ctx: KoaContext<LoginResponse, void, RegisterMemberRequest> ) => {
  const token = await MemberService.register(ctx.request.body);

  ctx.status = 200;
  ctx.body = {token};
};

registerMembers.validationScheme = {
  body: {
    name: Joi.string()
      .alphanum()
      .min(3),
    email: Joi.string()
      .email({ minDomainSegments: 2, tlds: { allow: ['be','com', 'net'] } }),
    birthdate: Joi.date().iso().less('now'),
    password: Joi.string()
      .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).min(12).max(128),
  },
};

const getMembersById = async (ctx: KoaContext<GetMemberByIdResponse, GetMemberRequest>) => {
  const member = await MemberService.getById(
    ctx.params.id === 'me' ? ctx.state.session.memberId : ctx.params.id,
  );
  ctx.status = 200;
  ctx.body = member;
};

getMembersById.validationScheme = {
  params: {
    id: Joi.alternatives().try(
      Joi.number().integer().positive(),
      Joi.string().valid('me'),  
    )},
};

const updateMembersById = async (
  ctx: KoaContext<UpdateMemberResponse,IdParams,UpdateMemberRequest> ) => {
  ctx.body = await MemberService.updateById(
    Number(ctx.params.id),{...ctx.request.body});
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
  const requireAdmin = makeRequireRole(Role.ADMIN);

  router.get('/', requireAuthentication, requireAdmin,validate(getAllMembers.validationScheme),getAllMembers);
  router.post('/',authDelay,validate(registerMembers.validationScheme),registerMembers);
  router.get('/:id', requireAuthentication,validate(getMembersById.validationScheme),checkMemberId,getMembersById);
  router.put('/:id', requireAuthentication,
    validate(updateMembersById.validationScheme),checkMemberId,updateMembersById);
  router.delete('/:id', requireAuthentication,validate(deleteMembers.validationScheme),checkMemberId,deleteMembers);

  parent.use(router.routes()).use(router.allowedMethods());
};
