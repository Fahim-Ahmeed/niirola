import 'express';

declare global {
  namespace Express {
    interface Request {
      /**
       * Exact raw request body.
       *
       * Used for webhook signature verification.
       */
      rawBody?: Buffer;
    }
  }
}

export {};
