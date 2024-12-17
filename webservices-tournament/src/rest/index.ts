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
import installSessionRouter from './session';

export default (app: KoaApplication) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/api',
  });

  /**
   * @apiDefine Base
   * @apiSuccess {Integer} id Unique identifier for the item.
   */

  /**
   * @api {get} /api/:id Get Item
   * @apiName GetItem
   * @apiGroup Item
   * @apiParam {Integer} id The ID of the item to fetch.
   * @apiSuccess {Object} item The requested item.
   * @apiError (Error 400) BadRequest You provided invalid data.
   * @apiError (Error 401) Unauthorized You need to be authenticated to access this resource.
   * @apiError (Error 403) Forbidden You don't have access to this resource.
   * @apiError (Error 404) NotFound The requested resource could not be found.
   */

  /**
   * @apiDefine AuthHeader
   * @apiHeader {String} Authorization Bearer token for authentication.
   */

  installTournamentRouter(router);
  installMemberRouter(router);
  installTeamRouter(router);
  installHealthRouter(router);
  installSessionRouter(router);

  app.use(router.routes()).use(router.allowedMethods());
};
