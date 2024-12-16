// src/rest/transaction.ts
import Router from '@koa/router';
import * as TeamService from '../service/team';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { CreateTeamRequest,
  CreateTeamResponse,
  GetAllTeamsResponse,
  GetTeamByIdResponse,
  UpdateTeamRequest,
  UpdateTeamResponse,
} from '../types/team';
import type { IdParams } from '../types/common';
import validate from '../core/validation';
// import { requireAuthentication } from '../core/auth';
import * as memberService from '../service/member';
import type { CheckOutMemberInTeamResponse, GetMembersByTeamIdResponse, 
  GetSpecificMemberByTeamIdResponse, 
  RegisterMemberInTeamRequest, 
  RegisterMemberInTeamResponse, 
  UpdateMemberInTeamRequest,
  UpdateMemberInTeamResponse} from '../types/member';
import Joi from 'joi';
import { requireAuthentication } from '../core/auth';

const getAllTeams = async (ctx: KoaContext<GetAllTeamsResponse>) => {
  const Team = await TeamService.getAll();
  ctx.body = {
    items: Team,
  };
};

getAllTeams.validationSheme = null;

const createTeams = async (
  ctx: KoaContext<CreateTeamResponse, void, CreateTeamRequest> ) => {
  const newTeam = await TeamService.create({
    ...ctx.request.body});
  
  const memberId = ctx.state.session.memberId;

  await memberService.registerMemberInTeam(newTeam.id,memberId, 'Admin');
  ctx.status = 201;
  ctx.body = newTeam;
};

createTeams.validationSheme = {
  body: {
    name: Joi.string().min(3).max(30),
  },
};

const getTeamsById = async (ctx: KoaContext<GetTeamByIdResponse, IdParams>) => {
  ctx.body = await TeamService.getById(Number(ctx.params.id));
};

getTeamsById.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const updateTeamsById = async (
  ctx: KoaContext<UpdateTeamResponse,IdParams,UpdateTeamRequest> ) => {
  ctx.body = await TeamService.updateById(
    Number(ctx.params.id),ctx.state.session.memberId,{...ctx.request.body,
    });
};

updateTeamsById.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
  body: {
    name: Joi.string().min(3).max(30),
  },
};

const deleteTeams = async (ctx: KoaContext<void, IdParams>) => {
  await TeamService.deleteById(Number(ctx.params.id), ctx.state.session.memberId);
  ctx.status = 204;
};

deleteTeams.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const getMembersByTeamId = async (ctx: KoaContext<GetMembersByTeamIdResponse, IdParams>) => {
  const members = await memberService.getMembersByTeamId(Number(ctx.params.id));

  ctx.body = {
    items: members.items,
  };
};

getMembersByTeamId.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const getSpecificMemberInTeam = async (ctx: KoaContext<GetSpecificMemberByTeamIdResponse, 
  IdParams>) => {
  const { id: teamId, memberId } = ctx.params;

  ctx.body = await memberService.getSpecificMemberByTeamId(
    Number(teamId), 
    Number(memberId),
  );
};

getSpecificMemberInTeam.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },
};

const registerMemberInTeam = async (
  ctx: KoaContext<RegisterMemberInTeamResponse, IdParams, RegisterMemberInTeamRequest>,
) => {
  const { type } = ctx.request.body;
  const teamID = Number(ctx.params.id);
  const memberId = ctx.state.session.memberId;

  const response = await memberService.registerMemberInTeam(teamID, 
    memberId, type);

  ctx.status = 201;
  ctx.body = response;
};

registerMemberInTeam.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },

  body: {
    type: Joi.string().valid('Player', 'Coach', 'Manager', 'Support'),
  },
};

const updateMemberInTeam = async (
  ctx: KoaContext<UpdateMemberInTeamRequest, IdParams, UpdateMemberInTeamResponse>,
) => {
  const { id: teamId, memberId } = ctx.params;

  ctx.body = await memberService.updateMemberInTeam(Number(teamId),Number(memberId), ctx.request.body.type,
    ctx.state.session.memberId);
};

updateMemberInTeam.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },

  body: {
    type: Joi.string().valid('Player', 'Coach', 'Manager', 'Support', 'Admin'),
  },
};

const checkMemberOutOfTeam = async (
  ctx: KoaContext<CheckOutMemberInTeamResponse, IdParams>,
) => {
  const { id: teamID, memberId } = ctx.params;

  const response = await memberService.checkMemberOutOfTeam(Number(teamID), 
    Number(memberId), ctx.state.session.memberId);

  ctx.status = 200;
  ctx.body = response;
};

checkMemberOutOfTeam.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/teams',
  });

  // router.use(requireAuthentication);

  router.get('/',validate(getAllTeams.validationSheme) ,getAllTeams);
  router.get('/:id', validate(getTeamsById.validationSheme),getTeamsById);
  router.post('/', requireAuthentication, validate(createTeams.validationSheme),createTeams);
  router.put('/:id', requireAuthentication, validate(updateTeamsById.validationSheme),updateTeamsById);
  router.delete('/:id', requireAuthentication, validate(deleteTeams.validationSheme),deleteTeams);
  // MemberTeam
  router.get('/:id/members',validate(getMembersByTeamId.validationSheme),getMembersByTeamId);
  router.get('/:id/members/:memberId', validate(getSpecificMemberInTeam.validationSheme), getSpecificMemberInTeam);
  router.post('/:id/members', requireAuthentication,
    validate(registerMemberInTeam.validationScheme),registerMemberInTeam);
  //
  router.put('/:id/members/:memberId', requireAuthentication
    ,validate(updateMemberInTeam.validationScheme),updateMemberInTeam);
  router.delete('/:id/members/:memberId', requireAuthentication, validate(checkMemberOutOfTeam.validationScheme)
    ,checkMemberOutOfTeam);

  parent.use(router.routes()).use(router.allowedMethods());
};
