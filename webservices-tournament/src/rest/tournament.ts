// src/rest/transaction.ts
import Router from '@koa/router';
import * as tournamentService from '../service/tournaments';
import type { Context } from 'koa';

const getAllTournaments = async (ctx: Context) => {
  ctx.body = {
    items: tournamentService.getAll(),
  };
};

const createTournaments = async (ctx: Context) => {
  const newTournament = tournamentService.create({
    ...ctx.request,
    name: String(ctx.request.body.name),
    description: String(ctx.request.body.description),
    game: String(ctx.request.body.game),
    priceMoney: Number(ctx.request.body.priceMoney),
    date: new Date(ctx.request.body.date),
  });
  ctx.body = newTournament;
};

const getTournamentsById = async (ctx: Context) => {
  ctx.body = tournamentService.getById(Number(ctx.params.id));
};

const updateTournamentsById = async (ctx: Context) => {
  const {name,description,game,priceMoney,data} = ctx.request.body;

  ctx.body = tournamentService.updateById(
    Number(ctx.params.id),{name,description,game,priceMoney,data});
};

const deleteTournaments = async (ctx: Context) => {
  tournamentService.deleteById(Number(ctx.params.id));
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
