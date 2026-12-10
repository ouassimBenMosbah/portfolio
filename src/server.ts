import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { chatApi } from './server/chat-api';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Behind the VPS reverse proxy, trust it for the visitor IP (used by rate limiting).
 */
app.set('trust proxy', 'loopback');

/**
 * Chat API: Claude answers as Ouassim, from the content files.
 * Needs ANTHROPIC_API_KEY on the server; without it the endpoint answers 503.
 */
app.use(
  chatApi({
    apiKey: process.env['ANTHROPIC_API_KEY'],
    model: process.env['CHAT_MODEL'],
    perIpPer10Min: Number(process.env['CHAT_LIMIT_PER_IP']) || undefined,
    perDay: Number(process.env['CHAT_LIMIT_PER_DAY']) || undefined,
  }),
);

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
