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

const getAllTournaments = async (ctx: KoaContext<GetAllTournamentsResponse>) => {
  const tournaments = await tournamentService.getAll(ctx.state.session.memberId);
  ctx.body = {
    items: tournaments,
  };
};

getAllTournaments.validationScheme = null;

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
  ctx.body = await tournamentService.getById((ctx.params.id),ctx.state.session.memberId);
};

getTournamentsById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

const updateTournamentsById = async (
  ctx: KoaContext<UpdateTournamentResponse,IdParams,UpdateTournamentRequest> ) => {
  ctx.body = await tournamentService.updateById(
    (ctx.params.id),{...ctx.request.body,
      date: new Date(ctx.request.body.date),
    });
};

updateTournamentsById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
  body:{
    name: Joi.string(),
    makerID: Joi.number().integer().positive(),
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

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/tournaments',
  });
  router.use(requireAuthentication);

  router.get('/', validate(getAllTournaments.validationScheme), getAllTournaments);
  router.post('/', validate(createTournaments.validationScheme), createTournaments);
  router.get('/:id', validate(getTournamentsById.validationScheme),getTournamentsById);
  router.put('/:id', validate(updateTournamentsById.validationScheme), updateTournamentsById);
  router.delete('/:id', validate(deleteTournaments.validationScheme),deleteTournaments);

  parent.use(router.routes()).use(router.allowedMethods());
};
