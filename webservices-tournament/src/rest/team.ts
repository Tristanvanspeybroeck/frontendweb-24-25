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

const getAllTeams = async (ctx: KoaContext<GetAllTeamsResponse>) => {
  const Team = await TeamService.getAll();
  ctx.body = {
    items: Team,
  };
};

const createTeams = async (
  ctx: KoaContext<CreateTeamResponse, void, CreateTeamRequest> ) => {
  const newTeam = await TeamService.create({
    ...ctx.request.body});
  ctx.body = newTeam;
};

const getTeamsById = async (ctx: KoaContext<GetTeamByIdResponse, IdParams>) => {
  ctx.body = await TeamService.getById(Number(ctx.params.id));
};

const updateTeamsById = async (
  ctx: KoaContext<UpdateTeamResponse,IdParams,UpdateTeamRequest> ) => {
  ctx.body = await TeamService.updateById(
    Number(ctx.params.id),{...ctx.request.body,
    });
};

const deleteTeams = async (ctx: KoaContext<void, IdParams>) => {
  await TeamService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/teams',
  });

  router.get('/', getAllTeams);
  router.post('/', createTeams);
  router.get('/:id', getTeamsById);
  router.put('/:id', updateTeamsById);
  router.delete('/:id', deleteTeams);

  parent.use(router.routes()).use(router.allowedMethods());
};
