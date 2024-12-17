import Router from '@koa/router';
import Joi from 'joi';
import validate from '../core/validation';
import * as memberService from '../service/member';
import type {
  KoaContext,
  KoaRouter,
  TournamentAppState,
  TournamentAppContext,
} from '../types/koa';
import type { LoginResponse, LoginRequest } from '../types/member';
import { authDelay } from '../core/auth';

/**
 * @api {post} /sessions Login
 * @apiName Login
 * @apiGroup Sessions
 * @apiVersion 1.0.0
 * 
 * @apiBody {String} email User's email.
 * @apiBody {String} password User's password.
 * 
 * @apiSuccess {String} token The JWT token returned after successful login.
 * 
 * @apiError (Error 4xx) {String} message Invalid login credentials or error.
 * @apiError (Error 4xx) {String} message "Unauthorized" If the user is not logged in.
 * @apiError (Error 4xx) {String} message "Expired Token" If the token has expired.
 * 
 * @apiExample {json} Request Example:
 * POST /api/sessions
 * BODY:
 * {
 *   "email": "user@example.com",
 *   "password": "password123"
 * }
 * 
 * @apiExample {json} Response Example:
 * {
 *   "token": "jwt_token_here"
 * }
 * 
 * @apiErrorExample {json} Invalid Login Error Response:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "message": "Invalid login credentials"
 *     }
 * 
 * @apiErrorExample {json} Unauthorized Error Response:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "message": "Unauthorized"
 *     }
 * 
 * @apiErrorExample {json} Expired Token Error Response:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "message": "Expired Token"
 *     }
 */
const login = async (ctx: KoaContext<LoginResponse, void, LoginRequest>) => {

  const { email, password } = ctx.request.body;
  const token = await memberService.login(email, password); // 👈 3

  ctx.status = 200;
  ctx.body = { token };
};

login.validationScheme = {
  body: {
    email: Joi.string().email(),
    password: Joi.string(),
  },
};

export default function installSessionRouter(parent: KoaRouter) {
  const router = new Router<TournamentAppState, TournamentAppContext>({
    prefix: '/sessions',
  });

  router.post('/', authDelay, validate(login.validationScheme), login);

  parent.use(router.routes()).use(router.allowedMethods());
}
