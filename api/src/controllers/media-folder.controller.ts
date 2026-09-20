import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { HTTP_STATUS } from '../constants';
import {
  createMediaFolder,
  deleteMediaFolder,
  getMediaFolderById,
  getMediaFolders,
  updateMediaFolder,
} from '../services/media-folder.service';
import { sendSuccess } from '../utils/response';

import type {
  CreateMediaFolderInput,
  UpdateMediaFolderInput,
} from '../validators/media-folder.validators';

type MediaFolderIdRequest = AuthenticatedRequest & {
  params: {
    id: string;
  };
};

export const createMediaFolderController = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Authentication required',
    });
  }

  const folder = await createMediaFolder({
    ...(req.body as CreateMediaFolderInput),
    createdBy: req.user.userId,
  });

  return sendSuccess(res, 'Media folder created successfully', folder, HTTP_STATUS.CREATED);
};

export const getMediaFoldersController = async (_req: AuthenticatedRequest, res: Response) => {
  const folders = await getMediaFolders();

  return sendSuccess(res, 'Media folders fetched successfully', folders, HTTP_STATUS.OK);
};

export const getMediaFolderByIdController = async (req: MediaFolderIdRequest, res: Response) => {
  const folder = await getMediaFolderById(req.params.id);

  return sendSuccess(res, 'Media folder fetched successfully', folder, HTTP_STATUS.OK);
};

export const updateMediaFolderController = async (req: MediaFolderIdRequest, res: Response) => {
  const folder = await updateMediaFolder(req.params.id, req.body as UpdateMediaFolderInput);

  return sendSuccess(res, 'Media folder updated successfully', folder, HTTP_STATUS.OK);
};

export const deleteMediaFolderController = async (req: MediaFolderIdRequest, res: Response) => {
  const result = await deleteMediaFolder(req.params.id);

  return sendSuccess(res, 'Media folder deleted successfully', result, HTTP_STATUS.OK);
};
