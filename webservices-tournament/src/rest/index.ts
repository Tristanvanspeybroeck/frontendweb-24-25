import Router from '@koa/router';
import installTournamentRouter from './tournament';
import installMemberRouter from './member';
import installTeamRouter from './team';
import installHealthRouter from './health';
import type {
  TournamentAppContext,
  TournamentAppState,
  KoaApplication,
} from '../types/koa';

export default (app: KoaApplication) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/api',
  });

  installTournamentRouter(router);
  installMemberRouter(router);
  installTeamRouter(router);
  installHealthRouter(router);

  app.use(router.routes()).use(router.allowedMethods());
};
