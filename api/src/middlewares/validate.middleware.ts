import type { RequestHandler } from 'express';
import { z } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

export const validate = <T extends z.ZodType>(
  schema: T,
  target: ValidationTarget = 'body',
): RequestHandler => {
  return (req, _res, next) => {
    const input = req[target];
    const result = schema.safeParse(input);

    if (!result.success) {
      return next(result.error);
    }

    if (target === 'body') {
      req.body = result.data;
    } else if (target === 'query') {
      Object.assign(req.query, result.data);
    } else {
      Object.assign(req.params, result.data);
    }

    next();
  };
};
