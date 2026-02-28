import { betterAuth } from "better-auth";
import * as dotenv from "dotenv";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization } from "better-auth/plugins";
import { createDb } from "../db";
import * as authschema from "./auth-schema";
import * as schema from "../db/schema";

// Load .dev.vars for Better Auth CLI (which runs in Node.js)
dotenv.config({ path: ".dev.vars" });

/**
 * Creates a Better Auth instance from Cloudflare Worker bindings.
 * Called per-request since env isn't available at import time.
 */
export function createAuth(env: CloudflareBindings) {
    const db = createDb(env.DATABASE_URL);

    return betterAuth({
        database: drizzleAdapter(db, {
            provider: "pg",
            schema: { ...schema, ...authschema },
        }),
        baseURL: "http://wails.localhost:9245",
        secret: env.BETTER_AUTH_SECRET,
        socialProviders: {
            google: {
                clientId: env.GOOGLE_CLIENT_ID,
                clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
        },
        plugins: [organization()],
    });
}

/**
 * Static auth instance for Better Auth CLI.
 * CLI runs in Node.js and uses process.env.
 */
export const auth = createAuth(process.env as unknown as CloudflareBindings);

export type Auth = ReturnType<typeof createAuth>;
export type Session = typeof betterAuth extends (...args: any) => infer R
    ? R extends { $Infer: { Session: infer S } }
    ? S
    : never
    : never;

// Re-export a simpler session type for use in middleware
export type SessionData = {
    user: { id: string; name: string; email: string; image?: string | null };
    session: { id: string; userId: string; expiresAt: Date };
};
