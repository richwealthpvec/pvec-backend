import type { Session } from "./lib/auth";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";

/**
 * Shared Hono environment type for the entire app.
 * - Bindings  = Cloudflare Worker env vars (from worker-configuration.d.ts)
 * - Variables = values set on context by middleware
 */
export type AppEnv = {
    Bindings: CloudflareBindings;
    Variables: {
        db: NeonHttpDatabase;
        user: Session["user"];
        session: Session["session"];
        orgId: string;
    };
};
