import { Hono } from "hono";
import * as invoiceService from "../services/invoices";
import type { AppEnv } from "../types";

const invoiceRoutes = new Hono<AppEnv>();

/* GET  /  — list invoices */
invoiceRoutes.get("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const data = await invoiceService.listByOrg(db, orgId);
    return c.json(data);
});

/* GET  /:id  — single invoice with items */
invoiceRoutes.get("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");
    const invoice = await invoiceService.getById(db, orgId, id);

    if (!invoice) return c.json({ error: "Invoice not found" }, 404);
    return c.json(invoice);
});

/* POST /  — create invoice */
invoiceRoutes.post("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const user = c.get("user");
    const body = await c.req.json();

    const invoice = await invoiceService.create(db, {
        orgId,
        createdBy: user.id,
        invoiceNumber: body.invoiceNumber,
        customerId: body.customerId,
        currency: body.currency,
        subtotal: body.subtotal,
        taxTotal: body.taxTotal,
        discountTotal: body.discountTotal,
        total: body.total,
        balance: body.balance,
        issueDate: body.issueDate,
        dueDate: body.dueDate,
        notes: body.notes,
        items: body.items ?? [],
    });

    return c.json(invoice, 201);
});

/* PATCH /:id  — update invoice */
invoiceRoutes.patch("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");
    const body = await c.req.json();

    const updated = await invoiceService.update(db, orgId, id, body);
    if (!updated) return c.json({ error: "Invoice not found" }, 404);
    return c.json(updated);
});

/* DELETE /:id  — soft-delete invoice */
invoiceRoutes.delete("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");

    const deleted = await invoiceService.softDelete(db, orgId, id);
    if (!deleted) return c.json({ error: "Invoice not found" }, 404);
    return c.json({ message: "Invoice deleted" });
});

export default invoiceRoutes;
