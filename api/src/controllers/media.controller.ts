import type { Response } from 'express';

import { HTTP_STATUS } from '../constants';

import type { AuthenticatedRequest } from '../middlewares/auth.middleware';

import {
  deleteMedia,
  getMedia,
  getMediaById,
  getMediaUsage,
  moveMedia,
  updateMedia,
  uploadMedia,
} from '../services/media.service';

import { sendSuccess } from '../utils/response';

import type {
  GetMediaQueryInput,
  MoveMediaInput,
  UpdateMediaInput,
  UploadMediaInput,
} from '../validators/media.validators';

/*
 * ============================================================
 * REQUEST TYPES
 * ============================================================
 */

type MediaIdParams = {
  id: string;
};

type AuthenticatedRequestWithParams = AuthenticatedRequest & {
  params: MediaIdParams;
};

/*
 * ============================================================
 * UPLOAD MEDIA
 * ============================================================
 */

export const uploadMediaController = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Image file is required',
    });
  }

  if (!req.user) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Authentication required',
    });
  }

  const input = req.body as UploadMediaInput;

  const media = await uploadMedia({
    buffer: req.file.buffer,
    folderId: input.folderId,
    altText: input.altText,
    uploadedBy: req.user.userId,
  });

  return sendSuccess(res, 'Image uploaded successfully', media, HTTP_STATUS.CREATED);
};

/*
 * ============================================================
 * GET MEDIA
 * ============================================================
 */

export const getMediaController = async (req: AuthenticatedRequest, res: Response) => {
  const input = req.query as unknown as GetMediaQueryInput;

  const result = await getMedia(input);

  return sendSuccess(res, 'Media fetched successfully', result, HTTP_STATUS.OK);
};

/*
 * ============================================================
 * GET MEDIA BY ID
 * ============================================================
 */

export const getMediaByIdController = async (
  req: AuthenticatedRequestWithParams,
  res: Response,
) => {
  const media = await getMediaById(req.params.id);

  return sendSuccess(res, 'Media fetched successfully', media, HTTP_STATUS.OK);
};

/*
 * ============================================================
 * UPDATE MEDIA
 * ============================================================
 */

export const updateMediaController = async (req: AuthenticatedRequestWithParams, res: Response) => {
  const media = await updateMedia(req.params.id, req.body as UpdateMediaInput);

  return sendSuccess(res, 'Media updated successfully', media, HTTP_STATUS.OK);
};

/*
 * ============================================================
 * MOVE MEDIA
 * ============================================================
 */

export const moveMediaController = async (req: AuthenticatedRequestWithParams, res: Response) => {
  const input = req.body as MoveMediaInput;

  const media = await moveMedia(req.params.id, input.folderId);

  return sendSuccess(res, 'Media moved successfully', media, HTTP_STATUS.OK);
};

/*
 * ============================================================
 * DELETE MEDIA
 * ============================================================
 */

export const deleteMediaController = async (req: AuthenticatedRequestWithParams, res: Response) => {
  const result = await deleteMedia(req.params.id);

  return sendSuccess(res, 'Media deleted successfully', result, HTTP_STATUS.OK);
};

/*
 * ============================================================
 * GET MEDIA USAGE
 * ============================================================
 */

export const getMediaUsageController = async (
  req: AuthenticatedRequestWithParams,
  res: Response,
) => {
  const usage = await getMediaUsage(req.params.id);

  return sendSuccess(res, 'Media usage fetched successfully', usage, HTTP_STATUS.OK);
};
