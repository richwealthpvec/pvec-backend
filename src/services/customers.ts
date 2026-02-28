import { customers } from "../db/schema";
import { eq, and, isNull } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";

/* ── List customers for an org ─────────────────────── */
export async function listByOrg(db: NeonHttpDatabase, orgId: string) {
    return db
        .select()
        .from(customers)
        .where(and(eq(customers.organizationId, orgId), isNull(customers.deletedAt)))
        .orderBy(customers.createdAt);
}

/* ── Get single customer ───────────────────────────── */
export async function getById(db: NeonHttpDatabase, orgId: string, id: string) {
    const [customer] = await db
        .select()
        .from(customers)
        .where(
            and(
                eq(customers.id, id),
                eq(customers.organizationId, orgId),
                isNull(customers.deletedAt)
            )
        );

    return customer ?? null;
}

/* ── Create customer ───────────────────────────────── */
type CreateCustomerInput = {
    orgId: string;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    taxId?: string;
};

export async function create(db: NeonHttpDatabase, data: CreateCustomerInput) {
    const [customer] = await db
        .insert(customers)
        .values({
            organizationId: data.orgId,
            name: data.name,
            email: data.email,
            phone: data.phone,
            address: data.address,
            taxId: data.taxId,
        })
        .returning();

    return customer;
}

/* ── Update customer ───────────────────────────────── */
export async function update(
    db: NeonHttpDatabase,
    orgId: string,
    id: string,
    data: Partial<{
        name: string;
        email: string;
        phone: string;
        address: string;
        taxId: string;
    }>
) {
    const [updated] = await db
        .update(customers)
        .set(data)
        .where(and(eq(customers.id, id), eq(customers.organizationId, orgId)))
        .returning();

    return updated ?? null;
}

/* ── Soft-delete ───────────────────────────────────── */
export async function softDelete(db: NeonHttpDatabase, orgId: string, id: string) {
    const [deleted] = await db
        .update(customers)
        .set({ deletedAt: new Date() })
        .where(and(eq(customers.id, id), eq(customers.organizationId, orgId)))
        .returning();

    return deleted ?? null;
}
