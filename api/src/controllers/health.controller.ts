import { Request, Response } from 'express';
import { getHealthStatus } from '../services/health.service';
import { sendSuccess } from '../utils/response';

export const getHealth = async (_req: Request, res: Response) => {
  const health = getHealthStatus();

  return sendSuccess(res, 'Niirola API is healthy', health);
};
