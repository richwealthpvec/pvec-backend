import { Hono } from "hono";
import * as receiptService from "../services/receipts";
import type { AppEnv } from "../types";

const receiptRoutes = new Hono<AppEnv>();

/* GET  /  — list receipts */
receiptRoutes.get("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const data = await receiptService.listByOrg(db, orgId);
    return c.json(data);
});

/* GET  /:id  — single receipt */
receiptRoutes.get("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");
    const receipt = await receiptService.getById(db, orgId, id);

    if (!receipt) return c.json({ error: "Receipt not found" }, 404);
    return c.json(receipt);
});

/* POST /  — create receipt */
receiptRoutes.post("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const user = c.get("user");
    const body = await c.req.json();

    const receipt = await receiptService.create(db, {
        orgId,
        createdBy: user.id,
        receiptNumber: body.receiptNumber,
        paymentId: body.paymentId,
    });

    return c.json(receipt, 201);
});

export default receiptRoutes;
