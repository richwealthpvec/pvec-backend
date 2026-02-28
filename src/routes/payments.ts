import { Hono } from "hono";
import * as paymentService from "../services/payments";
import type { AppEnv } from "../types";

const paymentRoutes = new Hono<AppEnv>();

/* GET  /  — list payments */
paymentRoutes.get("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const data = await paymentService.listByOrg(db, orgId);
    return c.json(data);
});

/* GET  /:id  — single payment with allocations */
paymentRoutes.get("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");
    const payment = await paymentService.getById(db, orgId, id);

    if (!payment) return c.json({ error: "Payment not found" }, 404);
    return c.json(payment);
});

/* POST /  — create payment with allocations */
paymentRoutes.post("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const user = c.get("user");
    const body = await c.req.json();

    const payment = await paymentService.createWithAllocations(db, {
        orgId,
        createdBy: user.id,
        amount: body.amount,
        currency: body.currency,
        method: body.method,
        reference: body.reference,
        paymentDate: body.paymentDate,
        allocations: body.allocations,
    });

    return c.json(payment, 201);
});

export default paymentRoutes;
