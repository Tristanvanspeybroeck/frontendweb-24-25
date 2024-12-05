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
 * @swagger
 * components:
 *  schemas:
 *    Base:
 *      properties:
 *          id:
 *            type: integer
 *            format: "int32"
 *      required: 
 *        -id 
 */

  /**
 * @swagger
 * components:
 *   parameters:
 *     idParam:
 *       in: path
 *       name: id
 *       description: Id of the item to fetch/update/delete
 *       required: true
 *       schema:
 *         type: integer
 *         format: "int32"
 */

  /**
 * @swagger
 * components:
 *  securitySchemes:
 *    bearerAuth: # arbitrary name for the security scheme
 *      type: http
 *      scheme: bearer
 *      bearerFormat: JWT # optional, arbitrary value for documentation purposes
 */

  /**
 * @swagger
 * components:
 *   responses:
 *     400BadRequest:
 *       description: You provided invalid data
 *     401Unauthorized:
 *       description: You need to be authenticated to access this resource
 *     403Forbidden:
 *       description: You don't have access to this resource
 *     404NotFound:
 *       description: The requested resource could not be found
 */

  installTournamentRouter(router);
  installMemberRouter(router);
  installTeamRouter(router);
  installHealthRouter(router);
  installSessionRouter(router);

  app.use(router.routes()).use(router.allowedMethods());
};
