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

  router.post('/', validate(login.validationScheme), login);

  parent.use(router.routes()).use(router.allowedMethods());
}
