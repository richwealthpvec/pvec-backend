import { createMiddleware } from "hono/factory";
import { eq, and } from "drizzle-orm";
import { member } from "../db/schema";
import type { AppEnv } from "../types";

/**
 * Reads `:orgId` from the route params.
 * Verifies the current user is a member of that organisation.
 * Sets `orgId` on context. Returns 403 if not a member.
 */
export const orgMiddleware = createMiddleware<AppEnv>(async (c, next) => {
    const orgId = c.req.param("orgId");
    const user = c.get("user");
    const db = c.get("db");

    if (!orgId) {
        return c.json({ error: "Organisation ID is required" }, 400);
    }

    const membership = await db
        .select()
        .from(member)
        .where(and(eq(member.organizationId, orgId), eq(member.userId, user.id)))
        .limit(1);

    if (membership.length === 0) {
        return c.json({ error: "Forbidden — not a member of this organisation" }, 403);
    }

    c.set("orgId", orgId);
    await next();
});
