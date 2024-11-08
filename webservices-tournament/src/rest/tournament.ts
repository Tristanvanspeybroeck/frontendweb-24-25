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

const getAllTournaments = async (ctx: KoaContext<GetAllTournamentsResponse>) => {
  const tournaments = await tournamentService.getAll();
  ctx.body = {
    items: tournaments,
  };
};

const createTournaments = async (
  ctx: KoaContext<CreateTournamentResponse, void, CreateTournamentRequest> ) => {
  const newTournament = await tournamentService.create({
    ...ctx.request.body,
    makerID: Number(ctx.request.body.makerID),
    date: new Date(ctx.request.body.date),
  });
  ctx.body = newTournament;
};

const getTournamentsById = async (ctx: KoaContext<GetTournamentByIdResponse, IdParams>) => {
  ctx.body = await tournamentService.getById(Number(ctx.params.id));
};

const updateTournamentsById = async (
  ctx: KoaContext<UpdateTournamentResponse,IdParams,UpdateTournamentRequest> ) => {
  ctx.body = await tournamentService.updateById(
    Number(ctx.params.id),{...ctx.request.body,
      date: new Date(ctx.request.body.date),
    });
};

const deleteTournaments = async (ctx: KoaContext<void, IdParams>) => {
  await tournamentService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/tournaments',
  });

  router.get('/', getAllTournaments);
  router.post('/', createTournaments);
  router.get('/:id', getTournamentsById);
  router.put('/:id', updateTournamentsById);
  router.delete('/:id', deleteTournaments);

  parent.use(router.routes()).use(router.allowedMethods());
};
