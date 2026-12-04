// Decode, re-encode to an 800x450 WebP under a random name, then replace the old file.
import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ERROR_CODES } from '@elearn/shared';
import { AppError } from '../../lib/AppError.js';

const ACCEPTED = new Set(['jpeg', 'png', 'webp']);
const invalidFile = () =>
  new AppError(400, ERROR_CODES.INVALID_FILE, 'Use a JPEG, PNG or WebP image up to 2 MB.');

export async function toWebp(buffer) {
  if (!buffer?.length) throw invalidFile();
  try {
    const image = sharp(buffer, { limitInputPixels: 24_000_000 });
    const { format } = await image.metadata();
    if (!ACCEPTED.has(format)) throw invalidFile();
    // Metadata is dropped unless asked for; rotate() applies the EXIF orientation first.
    return await image.rotate().resize(800, 450, { fit: 'cover' }).webp().toBuffer();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw invalidFile();
  }
}

export async function writeThumbnail(uploadDir, webp) {
  const relative = `courses/${randomBytes(8).toString('hex')}.webp`;
  await mkdir(path.join(uploadDir, 'courses'), { recursive: true });
  await writeFile(path.join(uploadDir, relative), webp, { flag: 'wx' });
  return relative;
}

export async function removeThumbnail(uploadDir, relative, log) {
  if (!relative) return;
  try {
    await unlink(path.join(uploadDir, relative));
  } catch (error) {
    log?.warn({ err: error, file: relative }, 'Could not delete a thumbnail file');
  }
}
