// Test-only settings for the API suite. Nothing here is a production value.
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../../..');
export const API_DIR = path.resolve(import.meta.dirname, '..');
export const OUT_DIR = path.join(ROOT, 'reports', 'api-testing');
export const CALL_LOG = path.join(OUT_DIR, 'calls.jsonl');

// Its own database; the name must end in _test or the harness refuses it.
export const DB_NAME = 'elearn_api_test';
export const DB_URI = `mongodb://127.0.0.1:27017/${DB_NAME}?directConnection=true`;

export const ORIGIN = 'http://localhost:5173';
export const JWT_SECRET = 'api-test-only-value-not-a-real-secret-01';
export const UPLOAD_DIR = path.join(os.tmpdir(), 'elearn-api-test-uploads');
export const ADMIN = { email: 'admin@api-test.example', password: 'api-test-admin-password' };
export const STUDENT_PASSWORD = 'api-test-student-password';
