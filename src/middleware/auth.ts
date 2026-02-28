import { createMiddleware } from "hono/factory";
import { createAuth } from "../lib/auth";
import { createDb } from "../db";
import type { AppEnv } from "../types";

/**
 * Requires a valid session. Sets `user`, `session`, and `db` on the context.
 * Returns 401 if unauthenticated.
 */
export const authMiddleware = createMiddleware<AppEnv>(async (c, next) => {
    const db = createDb(c.env.DATABASE_URL);
    c.set("db", db);

    const auth = createAuth(c.env);
    const session = await auth.api.getSession({
        headers: c.req.raw.headers,
    });

    if (!session) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    c.set("user", session.user as AppEnv["Variables"]["user"]);
    c.set("session", session.session as AppEnv["Variables"]["session"]);
    await next();
});
