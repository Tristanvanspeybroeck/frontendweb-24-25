// src/rest/index.ts
import type Application from 'koa';

import Router from '@koa/router';
import installTournamentRouter from './tournament';

export default (app: Application) => {
  const router = new Router({
    prefix: '/api',
  });

  installTournamentRouter(router);

  app.use(router.routes()).use(router.allowedMethods());
};
