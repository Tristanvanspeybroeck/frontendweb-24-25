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
 * @apiParam {Number} id The unique ID of the item to fetch/update/delete.
 */

  /**
 * @api {get} /api/items/:id Get Item by ID
 * @apiName GetItem
 * @apiGroup Items
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id The unique ID of the item to fetch.
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiSuccess {Object} item The item object.
 * @apiSuccess {Number} item.id The item's unique ID.
 * @apiSuccess {String} item.name The item's name.
 * @apiSuccessExample {json} Success Response:
 * {
 *   "id": 1,
 *   "name": "Sample Item"
 * }
 * 
 * @apiError {String} code Invalid data.
 * @apiError {String} message Description of the error.
 * @apiErrorExample {json} Error Response:
 * {
 *   "code": "404",
 *   "message": "The requested resource could not be found"
 * }
 */

  /**
 * @api {put} /api/items/:id Update Item by ID
 * @apiName UpdateItem
 * @apiGroup Items
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id The unique ID of the item to update.
 * @apiBody {String} name The new name of the item.
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiSuccess {Object} item The updated item object.
 * @apiSuccess {Number} item.id The item's unique ID.
 * @apiSuccess {String} item.name The item's name.
 * @apiSuccessExample {json} Success Response:
 * {
 *   "id": 1,
 *   "name": "Updated Item"
 * }
 * 
 * @apiError {String} code Invalid data.
 * @apiError {String} message Description of the error.
 * @apiErrorExample {json} Error Response:
 * {
 *   "code": "400",
 *   "message": "You provided invalid data"
 * }
 */

  /**
 * @api {delete} /api/items/:id Delete Item by ID
 * @apiName DeleteItem
 * @apiGroup Items
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id The unique ID of the item to delete.
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiSuccess {String} message Success message indicating the item was deleted.
 * @apiSuccessExample {json} Success Response:
 *   HTTP/1.1 204 No Content
 * 
 * @apiError {String} code Forbidden error code.
 * @apiError {String} message You don't have access to delete this resource.
 * @apiErrorExample {json} Error Response:
 * {
 *   "code": "403",
 *   "message": "You don't have access to this resource"
 * }
 */

  /**
 * @api {get} /api/items Get All Items
 * @apiName GetAllItems
 * @apiGroup Items
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiSuccess {Object[]} items List of items.
 * @apiSuccess {Number} items.id The unique ID of the item.
 * @apiSuccess {String} items.name The name of the item.
 * @apiSuccessExample {json} Success Response:
 * [
 *   {
 *     "id": 1,
 *     "name": "Sample Item"
 *   },
 *   {
 *     "id": 2,
 *     "name": "Another Item"
 *   }
 * ]
 * 
 * @apiError {String} code Unauthorized access.
 * @apiError {String} message You need to be authenticated to access this resource.
 * @apiErrorExample {json} Error Response:
 * {
 *   "code": "401",
 *   "message": "You need to be authenticated to access this resource"
 * }
 */

  installTournamentRouter(router);
  installMemberRouter(router);
  installTeamRouter(router);
  installHealthRouter(router);
  installSessionRouter(router);

  app.use(router.routes()).use(router.allowedMethods());
};
