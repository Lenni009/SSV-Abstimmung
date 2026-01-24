import { vi } from 'vitest';

vi.stubEnv('DB_MIGRATIONS_FOLDER', 'drizzle');
vi.stubEnv('DB_FILE_NAME', 'file:./server/db/votes-test.db');
