import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import routes from './routes';
import { notFoundHandler } from './middlewares/not-found.middleware';
import { errorHandler } from './middlewares/error.middleware';
import { env } from './config/env';

const app = express();

app.use(
  express.json({
    verify: (req, _res, buf) => {
      /**
       * Preserve the exact raw request body.
       *
       * Courier webhook signature verification may require
       * the original request bytes rather than JSON.stringify(req.body).
       */
      (
        req as express.Request & {
          rawBody?: Buffer;
        }
      ).rawBody = Buffer.from(buf);
    },
  }),
);

app.use(express.urlencoded({ extended: true }));

/*
 * CORS
 *
 * Payment gateway callbacks and courier webhooks are
 * server-to-server requests.
 * They do not need browser CORS validation.
 */
app.use((req, res, next) => {
  const serverToServerPaths = [
    '/api/v1/payment/success',
    '/api/v1/payment/fail',
    '/api/v1/payment/cancel',
    '/api/v1/payment/ipn',
    '/api/v1/courier-webhooks',
  ];

  const isServerToServerRequest = serverToServerPaths.some((path) => req.path.startsWith(path));

  if (isServerToServerRequest) {
    next();
    return;
  }

  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (env.corsAllowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Not allowed by CORS'));
    },

    credentials: true,
  })(req, res, next);
});

app.use(cookieParser());

/*
 * Normal API routes
 */
app.use('/api/v1', routes);

/*
 * Health check
 */
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Niroola API is running',
  });
});

/*
 * 404 handler
 */
app.use(notFoundHandler);

/*
 * Global error handler
 */
app.use(errorHandler);

export default app;
