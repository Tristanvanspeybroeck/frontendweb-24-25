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
import Joi from 'joi';
import validate from '../core/validation';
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
  ctx.body = newTeam;
};

createTeams.validationSheme = {
  body: {
    name: Joi.string().alphanum().min(3).max(30),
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
    Number(ctx.params.id),{...ctx.request.body,
    });
};

updateTeamsById.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
  body: {
    name: Joi.string().alphanum().min(3).max(30),
  },
};

const deleteTeams = async (ctx: KoaContext<void, IdParams>) => {
  await TeamService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

deleteTeams.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/teams',
  });

  // router.use(requireAuthentication);

  router.get('/',validate(getAllTeams.validationSheme) ,getAllTeams);
  router.post('/', validate(createTeams.validationSheme),createTeams);
  router.get('/:id', validate(getTeamsById.validationSheme),getTeamsById);
  router.put('/:id', validate(updateTeamsById.validationSheme),updateTeamsById);
  router.delete('/:id', validate(deleteTeams.validationSheme),deleteTeams);

  parent.use(router.routes()).use(router.allowedMethods());
};
