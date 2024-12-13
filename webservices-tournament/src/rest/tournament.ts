// src/rest/transaction.ts
import Router from '@koa/router';
import * as tournamentService from '../service/tournament';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { CreateTournamentRequest,
  CreateTournamentResponse,
  GetAllTournamentsResponse,
  GetTournamentByIdResponse,
  UpdateTournamentRequest,
  UpdateTournamentResponse,
} from '../types/tournament';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication } from '../core/auth';
import type { GetAllTeamsInTournamentResponse, GetSpecificTeamInTournamentResponse } from '../types/team';
import * as TeamService from '../service/team';

const getAllTournamentsFromLogedInMember = async (ctx: KoaContext<GetAllTournamentsResponse>) => {
  const tournaments = await tournamentService.getAll(ctx.state.session.memberId);
  ctx.body = {
    items: tournaments,
  };
};

getAllTournamentsFromLogedInMember.validationScheme = null;

const createTournaments = async (
  ctx: KoaContext<CreateTournamentResponse, void, CreateTournamentRequest> ) => {
  const newTournament = await tournamentService.create({
    ...ctx.request.body,
    makerID: ctx.state.session.memberId,
  });
  ctx.body = newTournament;
};

// verder werken en kijken bij de joi syntax
createTournaments.validationScheme = {
  body:{
    name: Joi.string(),
    makerID: Joi.number().integer().positive(),
    description: Joi.string().optional(),
    game: Joi.string(),
    date: Joi.date().iso().greater('now'),
    priceMoney: Joi.number().positive().optional(),
  },
};

const getTournamentsById = async (ctx: KoaContext<GetTournamentByIdResponse, IdParams>) => {
  console.log(`Getting tournament with ID: ${ctx.params.id}`);
  const memberId = ctx.state.session.memberId;

  const response = await tournamentService.getById(Number(ctx.params.id),memberId);
  ctx.body = response;
};

getTournamentsById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

const updateTournamentsById = async (
  ctx: KoaContext<UpdateTournamentResponse,IdParams,UpdateTournamentRequest> ) => {
  ctx.body = await tournamentService.updateById(
    Number(ctx.params.id),ctx.state.session.memberId,{...ctx.request.body,
      date: new Date(ctx.request.body.date),
    });
};

updateTournamentsById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
  body:{
    name: Joi.string(),
    description: Joi.string().optional(),
    game: Joi.string(),
    date: Joi.date().iso().greater('now'),
    priceMoney: Joi.number().positive().optional(),
  },
};

const deleteTournaments = async (ctx: KoaContext<void, IdParams>) => {
  await tournamentService.deleteById((ctx.params.id),ctx.state.session.memberId);
  ctx.status = 204;
};

deleteTournaments.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

const getAllTeamsInTournament = async (ctx: KoaContext<GetAllTeamsInTournamentResponse,IdParams>) => {
  const teams = await TeamService.getAllTeamsInTournament(Number(ctx.params.id));

  ctx.body = {
    items: teams.items,
  };
};

getAllTeamsInTournament.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

const getSpecificTeamByTournamentId = async (ctx: KoaContext<GetSpecificTeamInTournamentResponse,IdParams>) => {
  
  ctx.body = await TeamService.getSpecificTeamInTournament(Number(ctx.params.id), Number(ctx.params.teamId));
};

getSpecificTeamByTournamentId.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
    teamId: Joi.number().integer().positive().required(),
  },
};

const registerTeamToTournament = async (ctx: KoaContext<{message: string},IdParams>) =>  {
  const {id: tournamentId, teamId: teamId} = ctx.params;
  await TeamService.checkIfMemberCanManageTeam(ctx.state.session.memberId, Number(teamId));

  const response = await TeamService.registerTeamToTournament(tournamentId,Number(teamId));

  ctx.status = 200;
  ctx.body = response;
};

registerTeamToTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
    teamId: Joi.number().integer().positive().required(),
  },
};

const checkTeamOutOfTournament = async (ctx: KoaContext<{message: string}, IdParams>) => {
  const { id: tournamentId, teamId } = ctx.params;

  await TeamService.checkIfMemberCanManageTeam(ctx.state.session.memberId, Number(teamId));
  await TeamService.checkTeamOutOfTournament(Number(tournamentId), Number(teamId));

  ctx.status = 200;
};

checkTeamOutOfTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    teamId: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/tournaments',
  });

  router.use(requireAuthentication);

  router.get('/', validate(getAllTournamentsFromLogedInMember.validationScheme), getAllTournamentsFromLogedInMember);
  router.post('/',validate(createTournaments.validationScheme), createTournaments);
  router.get('/:id',validate(getTournamentsById.validationScheme),getTournamentsById);
  router.put('/:id',validate(updateTournamentsById.validationScheme), updateTournamentsById);
  router.delete('/:id',validate(deleteTournaments.validationScheme),deleteTournaments);
  // TeamMember
  router.get('/:id/teams', validate(getAllTeamsInTournament.validationScheme),getAllTeamsInTournament);
  router.get('/:id/teams/:teamId', validate(getSpecificTeamByTournamentId.validationScheme)
    ,getSpecificTeamByTournamentId);
  router.post('/:id/teams/:teamId', validate(registerTeamToTournament.validationScheme),registerTeamToTournament);
  router.delete('/:id/teams/:teamId', validate(checkTeamOutOfTournament.validationScheme),checkTeamOutOfTournament);

  parent.use(router.routes()).use(router.allowedMethods());
};
