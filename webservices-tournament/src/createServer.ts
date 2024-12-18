// index.js
import Koa from 'koa';
import config from 'config';
import { getLogger } from './core/logging';
import installRest from './rest';
import { initializeData, shutdownData } from './data';
import type { KoaApplication, TournamentAppContext, TournamentAppState } from './types/koa';
import installMiddelware from './core/installMidelware';

const PORT = config.get<number>('port');

export interface Server{
  getApp(): KoaApplication,
  start(): Promise<void>,
  stop():Promise<void>
}

export default async function createServer(): Promise<Server> {
  const app = new Koa<TournamentAppState,TournamentAppContext>();

  installMiddelware(app);
  await initializeData();
  installRest(app);

  return {
    getApp(){
      return app;
    },
    start(){
      return new Promise<void>((resolve) => {
        app.listen(PORT, () => {
          getLogger().info(`🚀 Server listening on http://127.0.0.1:${PORT}`);
          resolve();
        });
      });
    },
    async stop() {
      app.removeAllListeners();
      await shutdownData();
      getLogger().info('Goodbye! 👋');
    },
  };

}
