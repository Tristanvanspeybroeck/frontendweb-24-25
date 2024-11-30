import type { ParameterizedContext } from 'koa';
import type Application from 'koa';
import type Router from '@koa/router';
import type { SessionInfo } from './auth';

export interface TournamentAppState {
  session: SessionInfo;
}
// 👇 2
export interface TournamentAppContext<
  Params = unknown,
  RequestBody = unknown,
  Query = unknown,
> {
  request: {
    body: RequestBody;
    query: Query;
  };
  params: Params;
}

// 👇 3
export type KoaContext<
  ResponseBody = unknown,
  Params = unknown,
  RequestBody = unknown,
  Query = unknown,
> = ParameterizedContext<
  
  TournamentAppState,
  TournamentAppContext<Params, RequestBody, Query>,
  ResponseBody
>;

export interface KoaApplication
  extends Application<TournamentAppState, TournamentAppContext> {}

export interface KoaRouter extends Router<TournamentAppState, TournamentAppContext> {}
