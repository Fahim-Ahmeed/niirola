import { Response } from "express";
import { HTTP_STATUS } from "../constants";
export const sendSuccess = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode =  HTTP_STATUS.OK,
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
  });
};
export const sendError = (
  res: Response,
  message: string,
  statusCode = 500,
) => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};