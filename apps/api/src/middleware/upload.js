// One image field in memory, at most 2 MB, no other fields (E11).
import multer from 'multer';
import { LIMITS } from '@elearn/shared';

export const thumbnailUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: LIMITS.MAX_UPLOAD_BYTES, files: 1, fields: 0, parts: 1 },
}).single('thumbnail');
