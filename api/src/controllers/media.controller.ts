import type { Response } from 'express';
import type { MediaFolder } from '../models/media.model';
import { HTTP_STATUS } from '../constants';
import type { AuthenticatedRequest } from '../middlewares/auth.middleware';
import {
  uploadMedia,
  deleteMedia,
  getMedia,
  getMediaById,
  updateMedia,
} from '../services/media.service';
import { sendSuccess } from '../utils/response';
import type { UpdateMediaInput } from '../validators/media.validators';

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

  const media = await uploadMedia({
    buffer: req.file.buffer,
    folder: req.body.folder,
    altText: req.body.altText,
    uploadedBy: req.user.userId,
  });

  return sendSuccess(res, 'Image uploaded successfully', media, HTTP_STATUS.CREATED);
};
type MediaIdParams = {
  id: string;
};
type AuthenticatedRequestWithParams = AuthenticatedRequest & {
  params: MediaIdParams;
};
export const deleteMediaController = async (
  req: AuthenticatedRequest & {
    params: MediaIdParams;
  },
  res: Response,
) => {
  const result = await deleteMedia(req.params.id);

  return sendSuccess(res, 'Media deleted successfully', result, HTTP_STATUS.OK);
};
export const getMediaController = async (req: AuthenticatedRequest, res: Response) => {
  const page = Math.max(Number(req.query.page) || 1, 1);

  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

  const folder = typeof req.query.folder === 'string' ? req.query.folder : undefined;

  const result = await getMedia({
    page,
    limit,
    folder: folder as MediaFolder | undefined,
  });

  return sendSuccess(res, 'Media fetched successfully', result, HTTP_STATUS.OK);
};

export const getMediaByIdController = async (
  req: AuthenticatedRequestWithParams,
  res: Response,
) => {
  const media = await getMediaById(req.params.id);

  return sendSuccess(res, 'Media fetched successfully', media, HTTP_STATUS.OK);
};
export const updateMediaController = async (
  req: AuthenticatedRequest & {
    params: MediaIdParams;
  },
  res: Response,
) => {
  const media = await updateMedia(req.params.id, req.body as UpdateMediaInput);

  return sendSuccess(res, 'Media updated successfully', media, HTTP_STATUS.OK);
};
