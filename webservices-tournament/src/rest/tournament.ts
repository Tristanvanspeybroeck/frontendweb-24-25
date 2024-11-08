// src/rest/transaction.ts
import Router from '@koa/router';
import * as tournamentService from '../service/tournament';
import type { Context } from 'koa';

const getAllTournaments = async (ctx: Context) => {
  const tournaments = await tournamentService.getAll();
  ctx.body = {
    items: tournaments,
  };
};

const createTournaments = async (ctx: Context) => {
  const newTournament = await tournamentService.create({
    ...ctx.request.body,
    makerID: Number(ctx.request.body.makerID),
    priceMoney: Number(ctx.request.body.priceMoney),
    date: new Date(ctx.request.body.date),
  });
  ctx.body = newTournament;
};

const getTournamentsById = async (ctx: Context) => {
  ctx.body = await tournamentService.getById(Number(ctx.params.id));
};

const updateTournamentsById = async (ctx: Context) => {
  ctx.body = await tournamentService.updateById(
    Number(ctx.params.id),{...ctx.request.body,
      priceMoney: Number(ctx.request.body.priceMoney),
      date: new Date(ctx.request.body.date),
    });
};

const deleteTournaments = async (ctx: Context) => {
  await tournamentService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

export default (parent: Router) => {
  const router = new Router({
    prefix: '/tournaments',
  });

  router.get('/', getAllTournaments);
  router.post('/', createTournaments);
  router.get('/:id', getTournamentsById);
  router.put('/:id', updateTournamentsById);
  router.delete('/:id', deleteTournaments);

  parent.use(router.routes()).use(router.allowedMethods());
};
