import type { RequestHandler } from 'express';
import { z } from 'zod';

export const validate = <T extends z.ZodType>(schema: T): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(result.error);
    }

    req.body = result.data;

    next();
  };
};
