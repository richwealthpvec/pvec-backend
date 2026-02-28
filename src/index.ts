import { Hono } from "hono";
import { cors } from "hono/cors";
import { createAuth } from "./lib/auth";
import { authMiddleware } from "./middleware/auth";
import { orgMiddleware } from "./middleware/org";
import invoiceRoutes from "./routes/invoices";
import receiptRoutes from "./routes/receipts";
import paymentRoutes from "./routes/payments";
import customerRoutes from "./routes/customers";
import type { AppEnv } from "./types";

const app = new Hono<AppEnv>();

/* ── CORS ──────────────────────────────────────────── */
app.use(
  "*",
  cors({
    origin: (origin) => {
      const allowedOrigins = ["http://wails.localhost:9245"];
      if (origin && allowedOrigins.includes(origin)) {
        return origin;
      }
      return allowedOrigins[0];
    },
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

/* ── Better Auth handler ───────────────────────────── */
app.on(["POST", "GET"], "/api/auth/*", (c) => {
  const auth = createAuth(c.env);
  return auth.handler(c.req.raw);
});

/* ── Health check ──────────────────────────────────── */
app.get("/", (c) => c.json({ status: "ok" }));

/* ── Protected org-scoped routes ───────────────────── */
const orgApi = new Hono<AppEnv>();
orgApi.use("*", authMiddleware);
orgApi.use("*", orgMiddleware);

orgApi.route("/invoices", invoiceRoutes);
orgApi.route("/receipts", receiptRoutes);
orgApi.route("/payments", paymentRoutes);
orgApi.route("/customers", customerRoutes);

app.route("/api/orgs/:orgId", orgApi);

export default app;
