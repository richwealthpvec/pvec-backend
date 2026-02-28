import { Hono } from "hono";
import * as customerService from "../services/customers";
import type { AppEnv } from "../types";

const customerRoutes = new Hono<AppEnv>();

/* GET  /  — list customers */
customerRoutes.get("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const data = await customerService.listByOrg(db, orgId);
    return c.json(data);
});

/* GET  /:id  — single customer */
customerRoutes.get("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");
    const customer = await customerService.getById(db, orgId, id);

    if (!customer) return c.json({ error: "Customer not found" }, 404);
    return c.json(customer);
});

/* POST /  — create customer */
customerRoutes.post("/", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const body = await c.req.json();

    const customer = await customerService.create(db, {
        orgId,
        name: body.name,
        email: body.email,
        phone: body.phone,
        address: body.address,
        taxId: body.taxId,
    });

    return c.json(customer, 201);
});

/* PATCH /:id  — update customer */
customerRoutes.patch("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");
    const body = await c.req.json();

    const updated = await customerService.update(db, orgId, id, body);
    if (!updated) return c.json({ error: "Customer not found" }, 404);
    return c.json(updated);
});

/* DELETE /:id  — soft-delete customer */
customerRoutes.delete("/:id", async (c) => {
    const db = c.get("db");
    const orgId = c.get("orgId");
    const id = c.req.param("id");

    const deleted = await customerService.softDelete(db, orgId, id);
    if (!deleted) return c.json({ error: "Customer not found" }, 404);
    return c.json({ message: "Customer deleted" });
});

export default customerRoutes;
