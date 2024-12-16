import Router from '@koa/router';
import * as healthService from '../service/health';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { PingResponse, VersionResponse } from '../types/health';
import validate from '../core/validation';

/**
 * @api {get} /health/ping Ping the server
 * @apiVersion 1.0.0
 * @apiName Ping
 * @apiGroup Health
 * @apiDescription This endpoint checks if the server is responding by returning a simple "ping" response.
 * 
 * @apiSuccess {String} message The "ping" response message from the server.
 */

const ping = async (ctx: KoaContext<PingResponse>) => {
  ctx.status = 200;
  ctx.body = healthService.ping();
};
ping.validationScheme = null;

/**
 * @api {get} /health/version Get server version
 * @apiVersion 1.0.0
 * @apiName GetVersion
 * @apiGroup Health
 * @apiDescription This endpoint retrieves the current version of the server.
 * 
 * @apiSuccess {String} version The current version of the server.
 */

const getVersion = async (ctx: KoaContext<VersionResponse>) => {
  ctx.status = 200;
  ctx.body = healthService.getVersion();
};
getVersion.validationScheme = null;

export default function installTournamentsRoutes(parent: KoaRouter) {
  const router = new Router<TournamentAppState, TournamentAppContext>({ prefix: '/health' });

  router.get('/ping', validate(ping.validationScheme),ping);
  router.get('/version', validate(getVersion.validationScheme), getVersion);

  parent.use(router.routes()).use(router.allowedMethods());
};
