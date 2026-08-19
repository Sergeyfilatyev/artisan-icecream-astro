import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@db/schema';

export type Database = ReturnType<typeof drizzle<typeof schema>>;

export function getDb(d1Instance?: D1Database): Database {
  if (!d1Instance) {
    throw new Error('Cloudflare D1 binding (DB) is not available in runtime environment.');
  }
  return drizzle(d1Instance, { schema });
}

export { schema };
export * from '@db/schema';
