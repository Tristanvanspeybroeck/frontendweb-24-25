// src/rest/index.ts
import type Application from 'koa';

import Router from '@koa/router';
import installTournamentRouter from './tournament';
import installHealthRouter from './health';

export default (app: Application) => {
  const router = new Router({
    prefix: '/api',
  });

  installTournamentRouter(router);
  installHealthRouter(router);

  app.use(router.routes()).use(router.allowedMethods());
};
