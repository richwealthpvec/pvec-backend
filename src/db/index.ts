import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

/**
 * Creates a Drizzle client from the DATABASE_URL binding.
 * Called per-request in Cloudflare Workers.
 */
export function createDb(databaseUrl: string) {
    const sql = neon(databaseUrl);
    return drizzle(sql);
}
